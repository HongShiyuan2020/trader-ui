import { useCallback, useMemo, useState } from 'react';
import { Activity, Eye, EyeOff, Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCheckServerHealthMutation, useServersQuery } from '@/features/servers/api/servers.api';
import { CreateServerDialog } from '@/features/servers/components/create-server-dialog';
import type { Server, ServerHealthResponse } from '@/features/servers/schemas/server.schema';

const columnHelper = createDataTableColumnHelper<Server>();

export function ServersPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<number, boolean>>({});
  const [healthMap, setHealthMap] = useState<Record<number, ServerHealthResponse>>({});
  const [checkingId, setCheckingId] = useState<number | null>(null);

  const { data, isLoading, isFetching, refetch } = useServersQuery({ page, size: 10 });
  const healthMutation = useCheckServerHealthMutation();
  const { mutateAsync: checkHealth } = healthMutation;

  const handleCheckHealth = useCallback(
    async (server: Server) => {
      setCheckingId(server.id);
      try {
        const res = await checkHealth(server.id);
        setHealthMap((prev) => ({ ...prev, [server.id]: res }));
        if (res.is_reachable) {
          toast.success(`${server.name} 可达，延迟 ${res.cost} ms`);
        } else {
          toast.warning(`${server.name} Ping 不可达`);
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : '连通性检测失败');
      } finally {
        setCheckingId(null);
      }
    },
    [checkHealth],
  );

  const togglePassword = useCallback((id: number) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('id', {
          header: 'ID',
          cell: (info) => (
            <span className="font-mono text-xs text-muted-foreground">#{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor('name', {
          header: '服务器名称',
          cell: (info) => <span className="font-medium">{info.getValue()}</span>,
        }),
        columnHelper.accessor('ip', {
          header: 'IP / 域名',
          cell: ({ row }) => (
            <div className="space-y-0.5">
              <div className="font-mono text-xs">{row.original.ip}</div>
              {row.original.domain ? (
                <div className="text-xs text-muted-foreground">{row.original.domain}</div>
              ) : null}
            </div>
          ),
        }),
        columnHelper.accessor('ssh_user', {
          header: 'SSH 连接',
          cell: ({ row }) => (
            <span className="font-mono text-xs">
              {row.original.ssh_user} · :{row.original.ssh_port}
            </span>
          ),
        }),
        columnHelper.accessor('ssh_password', {
          header: 'SSH 密码',
          enableSorting: false,
          cell: ({ row }) => {
            const shown = Boolean(visiblePasswords[row.original.id]);
            return (
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs">
                  {shown ? row.original.ssh_password : '••••••••'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={shown ? '隐藏密码' : '显示密码'}
                  onClick={() => togglePassword(row.original.id)}
                >
                  {shown ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </Button>
              </div>
            );
          },
        }),
        columnHelper.display({
          id: 'health',
          header: '连通状态',
          cell: ({ row }) => {
            const result = healthMap[row.original.id];
            if (!result) {
              return <span className="text-xs text-muted-foreground">未检测</span>;
            }
            return result.is_reachable ? (
              <Badge
                variant="outline"
                className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
              >
                可达 · {result.cost} ms
              </Badge>
            ) : (
              <Badge variant="destructive">不可达</Badge>
            );
          },
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <div className="text-right">操作</div>,
          cell: ({ row }) => {
            const item = row.original;
            const isChecking = checkingId === item.id;
            return (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isChecking}
                  onClick={() => handleCheckHealth(item)}
                >
                  <Activity className="mr-1.5 size-3.5" />
                  {isChecking ? '检测中...' : 'Ping 检测'}
                </Button>
              </div>
            );
          },
        }),
      ]),
    [checkingId, handleCheckHealth, healthMap, togglePassword, visiblePasswords],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="服务器管理"
        description="管理托管主机、SSH 凭证及实时 ICMP 连通性探测。"
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`} />
              刷新
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-2 size-4" />
              添加服务器
            </Button>
          </>
        }
      />

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
        emptyTitle="暂无服务器"
        emptyDescription="点击右上角「添加服务器」录入第一台主机。"
        pagination={
          data ? { total: data.total, page: data.page, page_size: data.page_size } : undefined
        }
        onPageChange={setPage}
      />

      <CreateServerDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
