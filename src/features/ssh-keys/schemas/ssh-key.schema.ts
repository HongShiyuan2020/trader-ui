import { z } from 'zod';
import { createPageSchema } from '@/types/api';

export const SSHKeyItemSchema = z.object({
  id: z.number().int(),
  pub_key: z.string(),
});

export type SSHKeyItem = z.infer<typeof SSHKeyItemSchema>;

export const SSHKeyPageResponseSchema = createPageSchema(SSHKeyItemSchema);

export const CreateSSHKeySchema = z.object({
  comment: z.string().min(1, '请输入密钥备注（comment）').max(100),
});

export type CreateSSHKeyInput = z.infer<typeof CreateSSHKeySchema>;

export const SSHKeyCreateResponseSchema = z.object({
  id: z.number().int(),
  pub_key: z.string(),
});
