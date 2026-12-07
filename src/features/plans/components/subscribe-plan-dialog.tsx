import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSubscribePlanMutation } from '@/features/plans/api/plans.api';
import type { Plan } from '@/features/plans/schemas/plan.schema';
import { useUsersQuery } from '@/features/users/api/users.api';

interface SubscribePlanDialogProps {
  plan: Plan | null;
  onOpenChange: (open: boolean) => void;
}

export function SubscribePlanDialog({ plan, onOpenChange }: SubscribePlanDialogProps) {
  const [selectedUid, setSelectedUid] = useState<string>('');
  const { data: usersData } = useUsersQuery({ page: 1, size: 100 });
  const subscribeMutation = useSubscribePlanMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan || !selectedUid) return;

    try {
      const res = await subscribeMutation.mutateAsync({
        uid: Number(selectedUid),
        pid: plan.id,
      });
      if (res.success) {
        toast.success(`已为用户 #${selectedUid} 开通套餐「${plan.name}」`);
        setSelectedUid('');
        onOpenChange(false);
      } else {
        toast.error('订阅失败：仅主管理员 (user_id = 1) 有权为用户分配套餐');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '分配套餐失败');
    }
  };

  return (
    <Dialog
      open={Boolean(plan)}
      onOpenChange={(open) => {
        if (!open) setSelectedUid('');
        onOpenChange(open);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>分配套餐给用户</DialogTitle>
          <DialogDescription>
            将套餐「{plan?.name}」订阅绑定至指定用户账号（仅主管理员 ID=1 可执行）。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>目标用户</Label>
            <Select value={selectedUid} onValueChange={setSelectedUid}>
              <SelectTrigger>
                <SelectValue placeholder="请选择用户" />
              </SelectTrigger>
              <SelectContent>
                {(usersData?.data ?? []).map((u) => (
                  <SelectItem key={u.id} value={String(u.id)}>
                    #{u.id} {u.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={subscribeMutation.isPending}
            >
              取消
            </Button>
            <Button type="submit" disabled={!selectedUid || subscribeMutation.isPending}>
              {subscribeMutation.isPending ? '分配中...' : '确认分配'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
