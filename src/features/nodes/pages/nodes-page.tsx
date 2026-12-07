import { useMemo, useState } from 'react';
import { AlertTriangle, Plus, RefreshCw } from 'lucide-react';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNodesQuery } from '@/features/nodes/api/nodes.api';
import { CreateNodeDialog } from '@/features/nodes/components/create-node-dialog';
import { nodeStatusMeta, type NodeItem } from '@/features/nodes/schemas/node.schema';
import { useScriptsQuery } from '@/features/scripts/api/scripts.api';
import { useServersQuery } from '@/features/servers/api/servers.api';
import { useWsStore } from '@/hooks/use-realtime-ws';

const columnHelper = createDataTableColumnHelper<NodeItem>();

export function NodesPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  const errorLogs = useWsStore((s) => s.errorLogs);
  const openErrorDialog = useWsStore((s) => s.openErrorDialog);
  const latestError = errorLogs[0] ?? null;

  const { data, isLoading, isFetching, refetch } = useNodesQuery({ page, size: 10 });
  const { data: serversData } = useServersQuery({ page: 1, size: 100 });
  const { data: scriptsData } = useScriptsQuery({ page: 1, size: 100 });

  const serverLookup = useMemo(() => {
    const map = new Map<number, string>();
    for (const s of serversData?.data ?? []) {
      map.set(s.id, `${s.name} (${s.ip})`);
    }
    return map;
  }, [serversData]);

  const scriptLookup = useMemo(() => {
    const map = new Map<number, string>();
    for (const sc of scriptsData?.data ?? []) {
      map.set(sc.id, sc.name);
    }
    return map;
  }, [scriptsData]);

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
          header: '节点名称',
          cell: (info) => <span className="font-medium">{info.getValue()}</span>,
        }),
        columnHelper.accessor('server_id', {
          header: '所属服务器',
          cell: (info) => {
            const serverId = info.getValue();
            return (
              <span className="text-sm">{serverLookup.get(serverId) ?? `Server #${serverId}`}</span>
            );
          },
        }),
        columnHelper.accessor('script_id', {
          header: '初始化脚本',
          cell: (info) => {
            const scriptId = info.getValue();
            return (
              <span className="text-sm text-muted-foreground">
                {scriptLookup.get(scriptId) ?? `Script #${scriptId}`}
              </span>
            );
          },
        }),
        columnHelper.accessor('node_type', {
          header: '协议类型',
          cell: (info) => <Badge variant="outline">{info.getValue()}</Badge>,
        }),
        columnHelper.accessor('status', {
          header: '部署 / 运行状态',
          cell: (info) => {
            const meta = nodeStatusMeta[info.getValue()];
            return <Badge variant={meta.variant}>{meta.label}</Badge>;
          },
        }),
      ]),
    [scriptLookup, serverLookup],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="节点管理"
        description="在托管服务器上基于脚本部署代理节点，并通过 WebSocket 自动同步状态。"
        actions={
          <>
            {latestError ? (
              <Button variant="outline" onClick={() => openErrorDialog(latestError)}>
                <AlertTriangle className="mr-2 size-4 text-destructive" />
                部署错误日志 ({errorLogs.length})
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`} />
              刷新状态
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-2 size-4" />
              部署节点
            </Button>
          </>
        }
      />

      {latestError ? (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div className="space-y-0.5">
              <p className="font-medium text-destructive">
                最近一次节点部署失败（{latestError.receivedAt}）
              </p>
              <p className="line-clamp-1 font-mono text-xs text-muted-foreground">
                {latestError.err}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openErrorDialog(latestError)}
          >
            查看完整日志
          </Button>
        </div>
      ) : null}

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
        emptyTitle="暂无节点"
        emptyDescription="请先确保已配置服务器、SSH 密钥与初始化脚本，再部署新节点。"
        pagination={
          data ? { total: data.total, page: data.page, page_size: data.page_size } : undefined
        }
        onPageChange={setPage}
      />

      <CreateNodeDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
