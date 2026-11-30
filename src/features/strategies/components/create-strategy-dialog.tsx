import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateStrategyMutation } from '@/features/strategies/api/strategies.api';
import {
  CreateStrategySchema,
  type CreateStrategyInput,
} from '@/features/strategies/schemas/strategy.schema';

interface CreateStrategyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateStrategyDialog({ open, onOpenChange }: CreateStrategyDialogProps) {
  const createMutation = useCreateStrategyMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateStrategyInput>({
    resolver: zodResolver(CreateStrategySchema),
    defaultValues: {
      name: '',
      symbol: 'BTC/USDT',
      market: 'SPOT',
      maxAllocation: 50000,
    },
  });

  const onSubmit = async (values: CreateStrategyInput) => {
    try {
      await createMutation.mutateAsync(values);
      toast.success('策略创建成功');
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '创建策略失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>新建交易策略</DialogTitle>
          <DialogDescription>
            配置策略名称、交易对及风控资金上限，创建后默认为暂停状态。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="strategy-name">策略名称</Label>
            <Input id="strategy-name" placeholder="例如：BTC 网格做市 v2" {...register('name')} />
            {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="strategy-symbol">交易标的</Label>
              <Input id="strategy-symbol" placeholder="BTC/USDT" {...register('symbol')} />
              {errors.symbol ? (
                <p className="text-xs text-destructive">{errors.symbol.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label>市场类型</Label>
              <Controller
                name="market"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择市场" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SPOT">现货 (SPOT)</SelectItem>
                      <SelectItem value="FUTURES">合约 (FUTURES)</SelectItem>
                      <SelectItem value="OPTIONS">期权 (OPTIONS)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.market ? (
                <p className="text-xs text-destructive">{errors.market.message}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="strategy-allocation">资金上限 (USDT)</Label>
            <Input
              id="strategy-allocation"
              type="number"
              step={1000}
              {...register('maxAllocation', { valueAsNumber: true })}
            />
            {errors.maxAllocation ? (
              <p className="text-xs text-destructive">{errors.maxAllocation.message}</p>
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
