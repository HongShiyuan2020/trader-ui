import { useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { Button } from '@/components/ui/button';
import { usePlansQuery } from '@/features/plans/api/plans.api';
import { CreatePlanDialog } from '@/features/plans/components/create-plan-dialog';
import type { Plan } from '@/features/plans/schemas/plan.schema';

const columnHelper = createDataTableColumnHelper<Plan>();

export function PlansPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading, isFetching, refetch } = usePlansQuery({ page, size: 10 });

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
          header: '套餐名称',
          cell: (info) => <span className="font-medium">{info.getValue()}</span>,
        }),
        columnHelper.accessor('total', {
          header: '配额总量',
          cell: (info) => <span className="tabular-nums">{info.getValue().toLocaleString()}</span>,
        }),
      ]),
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="套餐管理"
        description="管理订阅套餐规格与资源配额总量。"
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
    </div>
  );
}
