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
import { useCreateSSHKeyMutation } from '@/features/ssh-keys/api/ssh-keys.api';
import {
  CreateSSHKeySchema,
  type CreateSSHKeyInput,
} from '@/features/ssh-keys/schemas/ssh-key.schema';

interface CreateSSHKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateSSHKeyDialog({ open, onOpenChange }: CreateSSHKeyDialogProps) {
  const createMutation = useCreateSSHKeyMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSSHKeyInput>({
    resolver: zodResolver(CreateSSHKeySchema),
    defaultValues: {
      comment: 'trader-deploy-key',
    },
  });

  const onSubmit = async (values: CreateSSHKeyInput) => {
    try {
      const res = await createMutation.mutateAsync(values);
      toast.success(`SSH 密钥对生成成功 (ID: ${res.id})`);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '生成 SSH 密钥失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>生成 SSH 密钥对</DialogTitle>
          <DialogDescription>
            服务端将自动生成新的公私钥对并安全保存私钥（部署节点默认使用 ID=1 的密钥）。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ssh-comment">密钥备注 (Comment)</Label>
            <Input id="ssh-comment" placeholder="admin@trader" {...register('comment')} />
            {errors.comment ? (
              <p className="text-xs text-destructive">{errors.comment.message}</p>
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
              {createMutation.isPending ? '生成中...' : '生成密钥'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
