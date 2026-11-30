import { useCallback, useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { PageHeader } from '@/components/data-display/page-header';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  useDeleteStrategyMutation,
  useStrategiesQuery,
  useUpdateStrategyStatusMutation,
} from '@/features/strategies/api/strategies.api';
import { CreateStrategyDialog } from '@/features/strategies/components/create-strategy-dialog';
import type { Strategy, StrategyStatus } from '@/features/strategies/schemas/strategy.schema';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';

const columnHelper = createDataTableColumnHelper<Strategy>();

const statusMeta: Record<
  StrategyStatus,
  { label: string; variant: 'default' | 'secondary' | 'outline' }
> = {
  running: { label: '运行中', variant: 'default' },
  paused: { label: '已暂停', variant: 'secondary' },
  stopped: { label: '已停止', variant: 'outline' },
};

export function StrategiesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StrategyStatus | 'all'>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Strategy | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useStrategiesQuery({
    page,
    pageSize: 6,
    search: debouncedSearch,
    status: statusFilter,
  });

  const toggleMutation = useUpdateStrategyStatusMutation();
  const deleteMutation = useDeleteStrategyMutation();

  const { mutateAsync: toggleStatus } = toggleMutation;

  const handleToggleStatus = useCallback(
    async (strategy: Strategy, checked: boolean) => {
      const nextStatus: StrategyStatus = checked ? 'running' : 'paused';
      try {
        await toggleStatus({ id: strategy.id, status: nextStatus });
        toast.success(`策略「${strategy.name}」已${checked ? '启动' : '暂停'}`);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : '更新状态失败');
      }
    },
    [toggleStatus],
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`已删除策略「${deleteTarget.name}」`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '删除失败');
    }
  };

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('name', {
          header: '策略名称',
          cell: (info) => <span className="font-medium">{info.getValue()}</span>,
        }),
        columnHelper.accessor('symbol', {
          header: '交易对',
          cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
        }),
        columnHelper.accessor('market', {
          header: '市场',
          cell: (info) => <Badge variant="outline">{info.getValue()}</Badge>,
        }),
        columnHelper.accessor('pnlPercent', {
          header: '收益率',
          cell: (info) => {
            const val = info.getValue();
            return (
              <span
                className={cn(
                  'font-medium tabular-nums',
                  val >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive',
                )}
              >
                {val >= 0 ? `+${val.toFixed(2)}%` : `${val.toFixed(2)}%`}
              </span>
            );
          },
        }),
        columnHelper.accessor('maxAllocation', {
          header: '资金上限',
          cell: (info) => <span className="tabular-nums">${info.getValue().toLocaleString()}</span>,
        }),
        columnHelper.accessor('status', {
          header: '状态',
          cell: (info) => {
            const meta = statusMeta[info.getValue()];
            return <Badge variant={meta.variant}>{meta.label}</Badge>;
          },
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <div className="text-right">操作</div>,
          cell: ({ row }) => {
            const item = row.original;
            return (
              <div className="flex items-center justify-end gap-3">
                <Switch
                  aria-label={`切换 ${item.name} 运行状态`}
                  checked={item.status === 'running'}
                  disabled={toggleMutation.isPending}
                  onCheckedChange={(checked) => handleToggleStatus(item, checked)}
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground hover:text-destructive"
                  aria-label={`删除 ${item.name}`}
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            );
          },
        }),
      ]),
    [handleToggleStatus, toggleMutation.isPending],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="策略管理"
        description="统一管理量化策略实例、资金额度分配及启停控制。"
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 size-4" />
            新建策略
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="搜索策略名称或交易对..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val as StrategyStatus | 'all');
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="全部状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            <SelectItem value="running">运行中</SelectItem>
            <SelectItem value="paused">已暂停</SelectItem>
            <SelectItem value="stopped">已停止</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        loading={isLoading}
        pagination={data?.meta}
        onPageChange={setPage}
      />

      <CreateStrategyDialog open={createOpen} onOpenChange={setCreateOpen} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="删除策略"
        description={`确定要删除策略「${deleteTarget?.name ?? ''}」吗？此操作无法撤销。`}
        confirmLabel="确认删除"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
