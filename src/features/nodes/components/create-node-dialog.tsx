import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router';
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
import { useScriptsQuery } from '@/features/scripts/api/scripts.api';
import { useServersQuery } from '@/features/servers/api/servers.api';
import { useSSHKeysQuery } from '@/features/ssh-keys/api/ssh-keys.api';

interface CreateNodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateNodeDialog({ open, onOpenChange }: CreateNodeDialogProps) {
  const createMutation = useCreateNodeMutation();
  const { data: serversData } = useServersQuery({ page: 1, size: 100 });
  const { data: scriptsData } = useScriptsQuery({ page: 1, size: 100 });
  const { data: sshKeysData } = useSSHKeysQuery({ page: 1, size: 100 });

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<CreateNodeInput>({
    resolver: zodResolver(CreateNodeSchema),
    defaultValues: {
      server_id: 0,
      node_name: '',
      node_type: 'hysteria2',
      script_id: 0,
      key_id: 0,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (!getValues('key_id') && sshKeysData?.data.length) {
      setValue('key_id', sshKeysData.data[0].id);
    }
    if (!getValues('script_id') && scriptsData?.data.length) {
      setValue('script_id', scriptsData.data[0].id);
    }
  }, [open, sshKeysData, scriptsData, getValues, setValue]);

  const onSubmit = async (values: CreateNodeInput) => {
    try {
      const res = await createMutation.mutateAsync(values);
      toast.success(`节点已提交部署 (ID: ${res.id})，后台正在通过 SSH 执行初始化脚本`);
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
            选择目标服务器、SSH 密钥与初始化脚本，系统将异步执行脚本并实时推送部署结果。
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
              <Label>SSH 密钥</Label>
              <Controller
                name="key_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ''}
                    onValueChange={(val) => field.onChange(Number(val))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择 SSH 密钥" />
                    </SelectTrigger>
                    <SelectContent>
                      {(sshKeysData?.data ?? []).map((k) => (
                        <SelectItem key={k.id} value={String(k.id)}>
                          Key #{k.id} ({k.pub_key.slice(0, 22)}...)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.key_id ? (
                <p className="text-xs text-destructive">{errors.key_id.message}</p>
              ) : !sshKeysData?.data.length ? (
                <p className="text-xs text-muted-foreground">
                  暂无密钥，请先前往{' '}
                  <Link to="/ssh-keys" className="underline" onClick={() => onOpenChange(false)}>
                    SSH 密钥
                  </Link>{' '}
                  生成。
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label>初始化脚本</Label>
              <Controller
                name="script_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ''}
                    onValueChange={(val) => field.onChange(Number(val))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择部署脚本" />
                    </SelectTrigger>
                    <SelectContent>
                      {(scriptsData?.data ?? []).map((sc) => (
                        <SelectItem key={sc.id} value={String(sc.id)}>
                          #{sc.id} {sc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.script_id ? (
                <p className="text-xs text-destructive">{errors.script_id.message}</p>
              ) : !scriptsData?.data.length ? (
                <p className="text-xs text-muted-foreground">
                  暂无脚本，请先前往{' '}
                  <Link to="/scripts" className="underline" onClick={() => onOpenChange(false)}>
                    脚本管理
                  </Link>{' '}
                  创建。
                </p>
              ) : null}
            </div>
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
