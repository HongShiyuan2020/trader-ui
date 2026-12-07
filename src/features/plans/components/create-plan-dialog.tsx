import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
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
import { Switch } from '@/components/ui/switch';
import { useNodesQuery } from '@/features/nodes/api/nodes.api';
import { useCreatePlanMutation } from '@/features/plans/api/plans.api';
import { CreatePlanSchema, type CreatePlanFormInput } from '@/features/plans/schemas/plan.schema';

interface CreatePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePlanDialog({ open, onOpenChange }: CreatePlanDialogProps) {
  const createMutation = useCreatePlanMutation();
  const { data: nodesData } = useNodesQuery({ page: 1, size: 100 });
  const [selectedNodes, setSelectedNodes] = useState<Record<number, string>>({});

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreatePlanFormInput>({
    resolver: zodResolver(CreatePlanSchema),
    defaultValues: {
      name: '',
      total: 100,
    },
  });

  const toggleNode = (nodeId: number, checked: boolean) => {
    setSelectedNodes((prev) => {
      const next = { ...prev };
      if (checked) {
        next[nodeId] = prev[nodeId] ?? '';
      } else {
        delete next[nodeId];
      }
      return next;
    });
  };

  const onSubmit = async (values: CreatePlanFormInput) => {
    try {
      const nodes = Object.entries(selectedNodes).map(([idStr, usageStr]) => {
        const trimmed = usageStr.trim();
        const parsedUsage = trimmed ? Number(trimmed) : null;
        return {
          id: Number(idStr),
          usage: parsedUsage !== null && Number.isFinite(parsedUsage) ? parsedUsage : null,
        };
      });

      const res = await createMutation.mutateAsync({
        name: values.name.trim(),
        total: values.total,
        nodes,
      });
      toast.success(`套餐创建成功 (ID: ${res.id})`);
      reset();
      setSelectedNodes({});
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '创建套餐失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>新建套餐</DialogTitle>
          <DialogDescription>定义订阅套餐名称、配额总量，并绑定可用代理节点。</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="plan-name">套餐名称</Label>
              <Input id="plan-name" placeholder="例如：Pro 月度版" {...register('name')} />
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan-total">配额总量 (total)</Label>
              <Input
                id="plan-total"
                type="number"
                {...register('total', { valueAsNumber: true })}
              />
              {errors.total ? (
                <p className="text-xs text-destructive">{errors.total.message}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label>绑定节点及单节点配额（可选）</Label>
            <div className="max-h-52 space-y-2 overflow-y-auto rounded-lg border p-3">
              {nodesData?.data.length ? (
                nodesData.data.map((node) => {
                  const isChecked = node.id in selectedNodes;
                  return (
                    <div
                      key={node.id}
                      className="flex items-center justify-between gap-3 rounded-md border bg-muted/20 px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <Switch
                          checked={isChecked}
                          onCheckedChange={(checked) => toggleNode(node.id, checked)}
                        />
                        <div>
                          <div className="text-sm font-medium">{node.name}</div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span>#{node.id}</span>
                            <Badge variant="outline" className="px-1 py-0 text-[10px]">
                              {node.node_type}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {isChecked ? (
                        <Input
                          type="number"
                          placeholder="配额(可选)"
                          className="h-7 w-28 text-xs"
                          value={selectedNodes[node.id]}
                          onChange={(e) =>
                            setSelectedNodes((prev) => ({ ...prev, [node.id]: e.target.value }))
                          }
                        />
                      ) : null}
                    </div>
                  );
                })
              ) : (
                <p className="py-3 text-center text-xs text-muted-foreground">
                  暂无可用节点，可先创建套餐或前往节点管理部署节点。
                </p>
              )}
            </div>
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
