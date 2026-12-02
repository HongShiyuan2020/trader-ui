import { useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNodesQuery } from '@/features/nodes/api/nodes.api';
import { CreateNodeDialog } from '@/features/nodes/components/create-node-dialog';
import type { NodeItem, NodeStatus } from '@/features/nodes/schemas/node.schema';
import { useServersQuery } from '@/features/servers/api/servers.api';

const columnHelper = createDataTableColumnHelper<NodeItem>();

const nodeStatusMeta: Record<
  NodeStatus,
  { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
  0: { label: '初始化中', variant: 'secondary' },
  1: { label: '已部署', variant: 'outline' },
  2: { label: '部署失败', variant: 'destructive' },
  3: { label: '运行中', variant: 'default' },
  4: { label: '已停止', variant: 'outline' },
};

export function NodesPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading, isFetching, refetch } = useNodesQuery({ page, size: 10 });
  const { data: serversData } = useServersQuery({ page: 1, size: 100 });

  const serverLookup = useMemo(() => {
    const map = new Map<number, string>();
    for (const s of serversData?.data ?? []) {
      map.set(s.id, `${s.name} (${s.ip})`);
    }
    return map;
  }, [serversData]);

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
    [serverLookup],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="节点管理"
        description="在托管服务器上部署与监控代理节点实例（当前支持 hysteria2）。"
        actions={
          <>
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

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
        emptyTitle="暂无节点"
        emptyDescription="请先确保已添加服务器与 SSH 密钥，再部署新节点。"
        pagination={
          data ? { total: data.total, page: data.page, page_size: data.page_size } : undefined
        }
        onPageChange={setPage}
      />

      <CreateNodeDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
