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
import { Textarea } from '@/components/ui/textarea';
import { useCreateScriptMutation } from '@/features/scripts/api/scripts.api';
import {
  CreateScriptSchema,
  type CreateScriptInput,
} from '@/features/scripts/schemas/script.schema';

interface CreateScriptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateScriptDialog({ open, onOpenChange }: CreateScriptDialogProps) {
  const createMutation = useCreateScriptMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateScriptInput>({
    resolver: zodResolver(CreateScriptSchema),
    defaultValues: {
      name: '',
      typ: 0,
      script: '#!/usr/bin/env bash\nset -euo pipefail\n\n',
    },
  });

  const onSubmit = async (values: CreateScriptInput) => {
    try {
      const res = await createMutation.mutateAsync({
        name: values.name.trim(),
        typ: values.typ,
        script: values.script,
      });
      toast.success(`脚本创建成功 (ID: ${res.id})`);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '创建脚本失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>新建运维脚本</DialogTitle>
          <DialogDescription>
            创建用于远程服务器初始化或节点部署的脚本模板（仅主管理员 ID=1 可操作）。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="script-name">脚本名称</Label>
              <Input id="script-name" placeholder="例如：install-hysteria2" {...register('name')} />
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label>脚本类型</Label>
              <Controller
                name="typ"
                control={control}
                render={({ field }) => (
                  <Select
                    value={String(field.value)}
                    onValueChange={(val) => field.onChange(Number(val))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择脚本类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Shell (0)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.typ ? <p className="text-xs text-destructive">{errors.typ.message}</p> : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="script-content">脚本内容</Label>
            <Textarea
              id="script-content"
              rows={8}
              className="min-h-48 font-mono text-xs leading-relaxed"
              placeholder="#!/usr/bin/env bash&#10;echo 'Hello Trader'"
              {...register('script')}
            />
            {errors.script ? (
              <p className="text-xs text-destructive">{errors.script.message}</p>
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
              {createMutation.isPending ? '保存中...' : '确认创建'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
