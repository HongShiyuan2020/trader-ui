import { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/data-table';
import { createDataTableColumnHelper } from '@/components/data-display/data-table-helpers';
import { EmptyState } from '@/components/feedback/empty-state';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  usePlansQuery,
  useSubscribePlanMutation,
  useUserPlansQuery,
} from '@/features/plans/api/plans.api';
import type { Plan } from '@/features/plans/schemas/plan.schema';
import type { UserItem } from '@/features/users/schemas/user.schema';
import { ApiError } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';

const columnHelper = createDataTableColumnHelper<Plan>();

interface UserPlansDialogProps {
  user: UserItem | null;
  onOpenChange: (open: boolean) => void;
}

export function UserPlansDialog({ user, onOpenChange }: UserPlansDialogProps) {
  const [page, setPage] = useState(1);
  const [selectedPid, setSelectedPid] = useState<string>('');
  const currentUser = useAuthStore((s) => s.user);

  const { data, isLoading, isError, error } = useUserPlansQuery(user?.id ?? null, {
    page,
    size: 5,
  });
  const { data: allPlansData } = usePlansQuery({ page: 1, size: 100 });
  const subscribeMutation = useSubscribePlanMutation();

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('id', {
          header: '套餐 ID',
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

  const handleSubscribe = async () => {
    if (!user || !selectedPid) return;
    try {
      const res = await subscribeMutation.mutateAsync({
        uid: user.id,
        pid: Number(selectedPid),
      });
      if (res.success) {
        toast.success(`已为用户 ${user.name} 开通套餐 #${selectedPid}`);
        setSelectedPid('');
      } else {
        toast.error('订阅失败：仅主管理员 (user_id = 1) 有权为用户分配套餐');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '分配套餐失败');
    }
  };

  const isForbidden = error instanceof ApiError && error.status === 401;

  return (
    <Dialog
      open={Boolean(user)}
      onOpenChange={(open) => {
        if (!open) {
          setPage(1);
          setSelectedPid('');
        }
        onOpenChange(open);
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>用户订阅套餐 · {user?.name}</DialogTitle>
          <DialogDescription>
            查看用户 #{user?.id} 已订阅的套餐列表（仅用户本人或主管理员 ID=1 可查看）。
          </DialogDescription>
        </DialogHeader>

        {currentUser?.id === 1 ? (
          <div className="flex items-center gap-2 rounded-lg border bg-muted/30 p-3">
            <Select value={selectedPid} onValueChange={setSelectedPid}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="选择要分配的套餐..." />
              </SelectTrigger>
              <SelectContent>
                {(allPlansData?.data ?? []).map((elm) => (
                  <SelectItem key={elm.plan_info.id} value={String(elm.plan_info.id)}>
                    #{elm.plan_info.id} {elm.plan_info.name} (配额 {elm.plan_info.total})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              disabled={!selectedPid || subscribeMutation.isPending}
              onClick={handleSubscribe}
            >
              {subscribeMutation.isPending ? '分配中...' : '分配套餐'}
            </Button>
          </div>
        ) : null}

        {isError && isForbidden ? (
          <EmptyState
            icon={ShieldAlert}
            title="无权限查看该用户套餐"
            description="后端仅允许主管理员 (user_id = 1) 或账号本人查看订阅记录。"
          />
        ) : (
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            loading={isLoading}
            emptyTitle="暂无已购套餐"
            emptyDescription="该用户当前尚未订阅任何套餐。"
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
