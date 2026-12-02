import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreatePlanMutation } from '@/features/plans/api/plans.api';
import { CreatePlanSchema, type CreatePlanInput } from '@/features/plans/schemas/plan.schema';

interface CreatePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePlanDialog({ open, onOpenChange }: CreatePlanDialogProps) {
  const createMutation = useCreatePlanMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreatePlanInput>({
    resolver: zodResolver(CreatePlanSchema),
    defaultValues: {
      name: '',
      total: 100,
    },
  });

  const onSubmit = async (values: CreatePlanInput) => {
    try {
      const res = await createMutation.mutateAsync(values);
      toast.success(`套餐创建成功 (ID: ${res.id})`);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '创建套餐失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>新建套餐</DialogTitle>
          <DialogDescription>
            定义订阅套餐名称与配额总量（如流量 GB 或名额上限）。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="plan-name">套餐名称</Label>
            <Input id="plan-name" placeholder="例如：Pro 月度版" {...register('name')} />
            {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="plan-total">配额总量 (total)</Label>
            <Input id="plan-total" type="number" {...register('total', { valueAsNumber: true })} />
            {errors.total ? (
              <p className="text-xs text-destructive">{errors.total.message}</p>
            ) : null}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              取消
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? '提交中...' : '确认创建'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
