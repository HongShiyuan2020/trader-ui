import { useEffect } from 'react';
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
import {
  useCreateScriptMutation,
  useUpdateScriptMutation,
} from '@/features/scripts/api/scripts.api';
import { ShellCodeEditor } from '@/features/scripts/components/shell-code-editor';
import {
  CreateScriptSchema,
  type CreateScriptInput,
  type ScriptItem,
} from '@/features/scripts/schemas/script.schema';

interface ScriptFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingScript?: ScriptItem | null;
}

const defaultScriptValues: CreateScriptInput = {
  name: '',
  typ: 0,
  script: '#!/usr/bin/env bash\nset -euo pipefail\n\n',
};

export function ScriptFormDialog({
  open,
  onOpenChange,
  editingScript = null,
}: ScriptFormDialogProps) {
  const isEditing = Boolean(editingScript);
  const createMutation = useCreateScriptMutation();
  const updateMutation = useUpdateScriptMutation();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateScriptInput>({
    resolver: zodResolver(CreateScriptSchema),
    defaultValues: defaultScriptValues,
  });

  useEffect(() => {
    if (!open) return;
    if (editingScript) {
      reset({
        name: editingScript.name,
        typ: editingScript.typ,
        script: editingScript.script,
      });
    } else {
      reset(defaultScriptValues);
    }
  }, [editingScript, open, reset]);

  const onSubmit = async (values: CreateScriptInput) => {
    try {
      const normalized = {
        name: values.name.trim(),
        typ: values.typ,
        script: values.script,
      };
      if (editingScript) {
        await updateMutation.mutateAsync({ id: editingScript.id, ...normalized });
        toast.success(`脚本「${normalized.name}」已更新`);
      } else {
        const res = await createMutation.mutateAsync(normalized);
        toast.success(`脚本创建成功 (ID: ${res.id})`);
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '保存脚本失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? `编辑脚本 #${editingScript?.id}` : '新建运维脚本'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? '支持 Shell 语法高亮、代码补全与常用运维片段插入。'
              : '创建用于远程服务器初始化或节点部署的脚本模板（仅主管理员 ID=1 可操作）。'}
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
            <Label>脚本内容</Label>
            <Controller
              name="script"
              control={control}
              render={({ field }) => (
                <ShellCodeEditor
                  value={field.value}
                  onChange={field.onChange}
                  height="320px"
                  expandedHeight="480px"
                />
              )}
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
              disabled={isPending}
            >
              取消
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? '保存中...' : isEditing ? '保存修改' : '确认创建'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
