import { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { EmptyState } from '@/components/feedback/empty-state';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { nodeStatusMeta, type NodeItem } from '@/features/nodes/schemas/node.schema';
import { usePlanNodesQuery } from '@/features/plans/api/plans.api';
import type { Plan } from '@/features/plans/schemas/plan.schema';
import { ApiError } from '@/lib/api-client';

const columnHelper = createDataTableColumnHelper<NodeItem>();

interface PlanNodesDialogProps {
  plan: Plan | null;
  onOpenChange: (open: boolean) => void;
}

export function PlanNodesDialog({ plan, onOpenChange }: PlanNodesDialogProps) {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = usePlanNodesQuery(plan?.id ?? null, {
    page,
    size: 5,
  });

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
        columnHelper.accessor('node_type', {
          header: '协议',
          cell: (info) => <Badge variant="outline">{info.getValue()}</Badge>,
        }),
        columnHelper.accessor('status', {
          header: '状态',
          cell: (info) => {
            const meta = nodeStatusMeta[info.getValue()];
            return <Badge variant={meta.variant}>{meta.label}</Badge>;
          },
        }),
      ]),
    [],
  );

  const isForbidden = error instanceof ApiError && error.status === 401;

  return (
    <Dialog
      open={Boolean(plan)}
      onOpenChange={(open) => {
        if (!open) setPage(1);
        onOpenChange(open);
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>套餐节点明细 · {plan?.name}</DialogTitle>
          <DialogDescription>
            通过 `/api/plan/node/page` 分页查看当前套餐绑定的节点列表（仅主管理员 ID=1 可访问）。
          </DialogDescription>
        </DialogHeader>

        {isError && isForbidden ? (
          <EmptyState
            icon={ShieldAlert}
            title="无权限查看节点明细"
            description="仅主管理员账号 (user_id = 1) 可以查询套餐绑定节点详情。"
          />
        ) : (
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            loading={isLoading}
            emptyTitle="暂无绑定节点"
            emptyDescription="该套餐尚未关联任何代理节点。"
            pagination={
              data ? { total: data.total, page: data.page, page_size: data.page_size } : undefined
            }
            onPageChange={setPage}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
