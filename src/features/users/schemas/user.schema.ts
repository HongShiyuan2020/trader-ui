import { z } from 'zod';
import { createPageSchema } from '@/types/api';

export const UserItemSchema = z.object({
  id: z.number().int(),
  name: z.string(),
});

export type UserItem = z.infer<typeof UserItemSchema>;

export const UserPageResponseSchema = createPageSchema(UserItemSchema);

export const CreateUserSchema = z.object({
  name: z.string().min(2, '用户名至少 2 个字符').max(64),
  password: z.string().min(6, '密码长度至少为 6 位').max(128),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;

export const UserCreateResponseSchema = z.object({
  id: z.number().int(),
});
