import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { z } from 'zod';
import { create } from 'zustand';
import { env } from '@/config/env';
import { nodeKeys } from '@/features/nodes/api/nodes.api';
import {
  NodeStatusSchema,
  nodeStatusMeta,
  type NodeStatus,
} from '@/features/nodes/schemas/node.schema';
import { useAuthStore } from '@/stores/auth-store';

export type WsConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'mock';

export interface NodeDeployErrorLog {
  id: string;
  status: NodeStatus;
  err: string;
  receivedAt: string;
}

interface WsState {
  status: WsConnectionStatus;
  lastEventText: string | null;
  errorLogs: NodeDeployErrorLog[];
  activeErrorLog: NodeDeployErrorLog | null;
  errorDialogOpen: boolean;
  setStatus: (status: WsConnectionStatus) => void;
  setLastEventText: (text: string | null) => void;
  pushErrorLog: (log: NodeDeployErrorLog) => void;
  openErrorDialog: (log?: NodeDeployErrorLog) => void;
  setErrorDialogOpen: (open: boolean) => void;
  clearErrorLogs: () => void;
}

export const useWsStore = create<WsState>((set, get) => ({
  status: 'disconnected',
  lastEventText: null,
  errorLogs: [],
  activeErrorLog: null,
  errorDialogOpen: false,
  setStatus: (status) => set({ status }),
  setLastEventText: (lastEventText) => set({ lastEventText }),
  pushErrorLog: (log) =>
    set((state) => ({
      errorLogs: [log, ...state.errorLogs].slice(0, 20),
      activeErrorLog: log,
    })),
  openErrorDialog: (log) =>
    set({
      activeErrorLog: log ?? get().activeErrorLog ?? get().errorLogs[0] ?? null,
      errorDialogOpen: true,
    }),
  setErrorDialogOpen: (errorDialogOpen) => set({ errorDialogOpen }),
  clearErrorLogs: () => set({ errorLogs: [], activeErrorLog: null, errorDialogOpen: false }),
}));

const WSBlockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('Connected'),
    data: z.object({ id: z.string(), status: z.number() }),
  }),
  z.object({
    type: z.literal('NodeCreateStatus'),
    data: z.object({
      status: NodeStatusSchema,
      err: z.string().optional().default(''),
    }),
  }),
  z.object({
    type: z.literal('Exit'),
    data: z.object({ msg: z.string() }),
  }),
]);

const WSMessageSchema = z.object({
  sessioin_id: z.string().optional(),
  block: WSBlockSchema,
});

function summarizeError(errText: string): string {
  const firstLine = errText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);
  if (!firstLine) return '节点初始化脚本执行异常，请检查服务器日志。';
  return firstLine.length > 90 ? `${firstLine.slice(0, 90)}...` : firstLine;
}

/**
 * Maintains an authenticated WebSocket session (`/ws?token=...`) to receive
 * real-time deployment events pushed from `WSManager`.
 */
export function useRealtimeWs() {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const setStatus = useWsStore((s) => s.setStatus);
  const setLastEventText = useWsStore((s) => s.setLastEventText);
  const pushErrorLog = useWsStore((s) => s.pushErrorLog);
  const openErrorDialog = useWsStore((s) => s.openErrorDialog);

  useEffect(() => {
    if (!token) {
      setStatus('disconnected');
      return;
    }

    if (env.VITE_ENABLE_MOCK) {
      setStatus('mock');
      return;
    }

    let disposed = false;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
    let attempt = 0;

    const connect = () => {
      if (disposed) return;
      setStatus('connecting');

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;
      socket = new WebSocket(url);

      socket.onopen = () => {
        attempt = 0;
        setStatus('connected');
      };

      socket.onmessage = (event) => {
        try {
          const parsed = WSMessageSchema.safeParse(JSON.parse(String(event.data)));
          if (!parsed.success) return;

          const { block } = parsed.data;
          if (block.type === 'NodeCreateStatus') {
            const { status, err } = block.data;
            const meta = nodeStatusMeta[status];
            const trimmedErr = err.trim();
            setLastEventText(
              trimmedErr
                ? `节点状态: ${meta.label} (${summarizeError(trimmedErr)})`
                : `节点状态更新: ${meta.label}`,
            );

            void queryClient.invalidateQueries({ queryKey: nodeKeys.all });
            void queryClient.invalidateQueries({ queryKey: ['plans'] });

            if (status === 2 || trimmedErr.length > 0) {
              const logEntry: NodeDeployErrorLog = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                status,
                err: trimmedErr || '脚本返回非零退出码或 SSH 执行失败（无 stderr 输出）',
                receivedAt: new Date().toLocaleTimeString(),
              };
              pushErrorLog(logEntry);
              toast.error(`节点部署失败 (${meta.label})`, {
                description: summarizeError(logEntry.err),
                action: {
                  label: '查看日志',
                  onClick: () => openErrorDialog(logEntry),
                },
              });
            } else {
              toast.success(`节点状态更新: ${meta.label}`);
            }
          } else if (block.type === 'Exit') {
            setLastEventText(`服务端通知: ${block.data.msg}`);
          }
        } catch {
          // Ignore non-JSON frames
        }
      };

      socket.onclose = () => {
        if (disposed) return;
        setStatus('disconnected');
        const delayMs = Math.min(15_000, 1000 * 2 ** attempt);
        attempt += 1;
        reconnectTimer = globalThis.setTimeout(connect, delayMs);
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer) globalThis.clearTimeout(reconnectTimer);
      socket?.close();
      setStatus('disconnected');
    };
  }, [token, queryClient, setStatus, setLastEventText, pushErrorLog, openErrorDialog]);
}
