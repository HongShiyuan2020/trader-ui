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
import { useCreateNodeMutation } from '@/features/nodes/api/nodes.api';
import { CreateNodeSchema, type CreateNodeInput } from '@/features/nodes/schemas/node.schema';
import { useServersQuery } from '@/features/servers/api/servers.api';

interface CreateNodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateNodeDialog({ open, onOpenChange }: CreateNodeDialogProps) {
  const createMutation = useCreateNodeMutation();
  const { data: serversData } = useServersQuery({ page: 1, size: 100 });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateNodeInput>({
    resolver: zodResolver(CreateNodeSchema),
    defaultValues: {
      server_id: 0,
      node_name: '',
      node_type: 'hysteria2',
    },
  });

  const onSubmit = async (values: CreateNodeInput) => {
    try {
      const res = await createMutation.mutateAsync(values);
      toast.success(`节点已提交部署 (ID: ${res.id})，后台正在通过 SSH 初始化`);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '创建节点失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>部署代理节点</DialogTitle>
          <DialogDescription>
            选择目标服务器与协议类型，系统将异步通过 SSH 执行部署脚本。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>目标服务器</Label>
            <Controller
              name="server_id"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : ''}
                  onValueChange={(val) => field.onChange(Number(val))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择一台服务器" />
                  </SelectTrigger>
                  <SelectContent>
                    {(serversData?.data ?? []).map((srv) => (
                      <SelectItem key={srv.id} value={String(srv.id)}>
                        #{srv.id} {srv.name} ({srv.ip})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.server_id ? (
              <p className="text-xs text-destructive">{errors.server_id.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="node-name">节点名称</Label>
              <Input id="node-name" placeholder="例如：JP-Hy2-01" {...register('node_name')} />
              {errors.node_name ? (
                <p className="text-xs text-destructive">{errors.node_name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label>协议类型</Label>
              <Controller
                name="node_type"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择协议" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hysteria2">hysteria2</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.node_type ? (
                <p className="text-xs text-destructive">{errors.node_type.message}</p>
              ) : null}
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
              {createMutation.isPending ? '部署中...' : '确认部署'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
