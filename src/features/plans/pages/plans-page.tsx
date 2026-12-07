import { useMemo, useState } from 'react';
import { Cpu, Plus, RefreshCw, UserPlus } from 'lucide-react';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePlansQuery } from '@/features/plans/api/plans.api';
import { CreatePlanDialog } from '@/features/plans/components/create-plan-dialog';
import { PlanNodesDialog } from '@/features/plans/components/plan-nodes-dialog';
import { SubscribePlanDialog } from '@/features/plans/components/subscribe-plan-dialog';
import type { Plan, PlanPageElm } from '@/features/plans/schemas/plan.schema';

const columnHelper = createDataTableColumnHelper<PlanPageElm>();

export function PlansPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [nodesTarget, setNodesTarget] = useState<Plan | null>(null);
  const [subscribeTarget, setSubscribeTarget] = useState<Plan | null>(null);

  const { data, isLoading, isFetching, refetch } = usePlansQuery({ page, size: 10 });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor((row) => row.plan_info.id, {
          id: 'id',
          header: 'ID',
          cell: (info) => (
            <span className="font-mono text-xs text-muted-foreground">#{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor((row) => row.plan_info.name, {
          id: 'name',
          header: '套餐名称',
          cell: (info) => <span className="font-medium">{info.getValue()}</span>,
        }),
        columnHelper.accessor((row) => row.plan_info.total, {
          id: 'total',
          header: '配额总量',
          cell: (info) => <span className="tabular-nums">{info.getValue().toLocaleString()}</span>,
        }),
        columnHelper.display({
          id: 'nodes',
          header: '绑定节点',
          cell: ({ row }) => {
            const validNodes = row.original.nodes.filter((n) => n.id !== null);
            if (!validNodes.length) {
              return <span className="text-xs text-muted-foreground">未绑定节点</span>;
            }
            return (
              <div className="flex flex-wrap gap-1.5">
                {validNodes.slice(0, 3).map((node) => (
                  <Badge key={node.id} variant="secondary" className="text-xs">
                    {node.name ?? `Node #${node.id}`}
                    {node.usage !== null ? ` (${node.usage})` : ''}
                  </Badge>
                ))}
                {validNodes.length > 3 ? (
                  <Badge variant="outline" className="text-xs">
                    +{validNodes.length - 3}
                  </Badge>
                ) : null}
              </div>
            );
          },
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <div className="text-right">操作</div>,
          cell: ({ row }) => (
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setNodesTarget(row.original.plan_info)}
              >
                <Cpu className="mr-1.5 size-3.5" />
                节点明细
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSubscribeTarget(row.original.plan_info)}
              >
                <UserPlus className="mr-1.5 size-3.5" />
                分配用户
              </Button>
            </div>
          ),
        }),
      ]),
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="套餐管理"
        description="管理订阅套餐规格、绑定代理节点配额并为用户分配订阅。"
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`} />
              刷新
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-2 size-4" />
              新建套餐
            </Button>
          </>
        }
      />

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
        emptyTitle="暂无套餐"
        emptyDescription="点击右上角「新建套餐」创建第一个套餐方案。"
        pagination={
          data ? { total: data.total, page: data.page, page_size: data.page_size } : undefined
        }
        onPageChange={setPage}
      />

      <CreatePlanDialog open={createOpen} onOpenChange={setCreateOpen} />
      <PlanNodesDialog
        plan={nodesTarget}
        onOpenChange={(open) => {
          if (!open) setNodesTarget(null);
        }}
      />
      <SubscribePlanDialog
        plan={subscribeTarget}
        onOpenChange={(open) => {
          if (!open) setSubscribeTarget(null);
        }}
      />
    </div>
  );
}
