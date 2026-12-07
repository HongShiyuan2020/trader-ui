import { AlertTriangle, Copy, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { nodeStatusMeta } from '@/features/nodes/schemas/node.schema';
import { useWsStore } from '@/hooks/use-realtime-ws';

export function NodeDeployErrorDialog() {
  const errorDialogOpen = useWsStore((s) => s.errorDialogOpen);
  const setErrorDialogOpen = useWsStore((s) => s.setErrorDialogOpen);
  const activeErrorLog = useWsStore((s) => s.activeErrorLog);
  const errorLogs = useWsStore((s) => s.errorLogs);
  const openErrorDialog = useWsStore((s) => s.openErrorDialog);
  const clearErrorLogs = useWsStore((s) => s.clearErrorLogs);

  const handleCopy = async () => {
    if (!activeErrorLog) return;
    try {
      await navigator.clipboard.writeText(activeErrorLog.err);
      toast.success('错误日志已复制到剪贴板');
    } catch {
      toast.error('复制失败，请手动选中复制');
    }
  };

  return (
    <Dialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-4" />
            <span>节点部署错误日志</span>
            {activeErrorLog ? (
              <Badge variant={nodeStatusMeta[activeErrorLog.status].variant}>
                {nodeStatusMeta[activeErrorLog.status].label}
              </Badge>
            ) : null}
          </DialogTitle>
          <DialogDescription>
            {activeErrorLog
              ? `接收时间：${activeErrorLog.receivedAt}（来自 WebSocket 实时推送）`
              : '暂无节点部署错误记录'}
          </DialogDescription>
        </DialogHeader>

        {errorLogs.length > 1 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground">最近记录:</span>
            {errorLogs.slice(0, 6).map((item, idx) => (
              <Button
                key={item.id}
                type="button"
                size="xs"
                variant={activeErrorLog?.id === item.id ? 'default' : 'outline'}
                onClick={() => openErrorDialog(item)}
              >
                #{idx + 1} · {item.receivedAt}
              </Button>
            ))}
          </div>
        ) : null}

        <pre className="max-h-96 overflow-auto rounded-lg border border-destructive/30 bg-muted p-4 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap text-foreground">
          {activeErrorLog?.err ?? '暂无错误信息'}
        </pre>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearErrorLogs}
            disabled={!errorLogs.length}
          >
            <Trash2 className="mr-1.5 size-3.5" />
            清空记录
          </Button>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={handleCopy} disabled={!activeErrorLog}>
              <Copy className="mr-1.5 size-3.5" />
              复制日志
            </Button>
            <Button type="button" onClick={() => setErrorDialogOpen(false)}>
              关闭
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
