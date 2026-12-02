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
import { useCreateServerMutation } from '@/features/servers/api/servers.api';
import {
  CreateServerFormSchema,
  type CreateServerFormInput,
} from '@/features/servers/schemas/server.schema';

interface CreateServerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateServerDialog({ open, onOpenChange }: CreateServerDialogProps) {
  const createMutation = useCreateServerMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateServerFormInput>({
    resolver: zodResolver(CreateServerFormSchema),
    defaultValues: {
      name: '',
      ip: '',
      domain: '',
      ssh_port: 22,
      ssh_user: 'root',
      ssh_password: '',
    },
  });

  const onSubmit = async (values: CreateServerFormInput) => {
    try {
      const trimmedDomain = values.domain?.trim();
      const res = await createMutation.mutateAsync({
        name: values.name.trim(),
        ip: values.ip.trim(),
        domain: trimmedDomain ? trimmedDomain : null,
        ssh_port: values.ssh_port,
        ssh_user: values.ssh_user.trim(),
        ssh_password: values.ssh_password,
      });
      toast.success(`服务器创建成功 (ID: ${res.id})`);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '创建服务器失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>添加服务器</DialogTitle>
          <DialogDescription>录入主机网络地址与 SSH 凭证，用于后续部署代理节点。</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="srv-name">服务器名称</Label>
              <Input id="srv-name" placeholder="例如：Tokyo-Edge-01" {...register('name')} />
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="srv-ip">IP 地址</Label>
              <Input id="srv-ip" placeholder="203.0.113.10" {...register('ip')} />
              {errors.ip ? <p className="text-xs text-destructive">{errors.ip.message}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="srv-domain">域名（可选）</Label>
              <Input id="srv-domain" placeholder="jp1.example.com" {...register('domain')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="srv-port">SSH 端口</Label>
              <Input
                id="srv-port"
                type="number"
                {...register('ssh_port', { valueAsNumber: true })}
              />
              {errors.ssh_port ? (
                <p className="text-xs text-destructive">{errors.ssh_port.message}</p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="srv-user">SSH 用户名</Label>
              <Input id="srv-user" placeholder="root" {...register('ssh_user')} />
              {errors.ssh_user ? (
                <p className="text-xs text-destructive">{errors.ssh_user.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="srv-pass">SSH 密码</Label>
              <Input
                id="srv-pass"
                type="password"
                placeholder="••••••••"
                {...register('ssh_password')}
              />
              {errors.ssh_password ? (
                <p className="text-xs text-destructive">{errors.ssh_password.message}</p>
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
              {createMutation.isPending ? '提交中...' : '确认创建'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
