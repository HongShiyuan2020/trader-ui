import { z } from 'zod';
import { createPageSchema } from '@/types/api';

export const ServerSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  ip: z.string(),
  domain: z.string().nullable(),
  ssh_port: z.number().int(),
  ssh_user: z.string(),
  ssh_password: z.string(),
});

export type Server = z.infer<typeof ServerSchema>;

export const ServerPageResponseSchema = createPageSchema(ServerSchema);
export type ServerPageResponse = z.infer<typeof ServerPageResponseSchema>;

export const CreateServerFormSchema = z.object({
  name: z.string().min(1, '请输入服务器名称').max(64),
  ip: z.string().min(1, '请输入服务器 IP 地址'),
  domain: z.string().optional(),
  ssh_port: z
    .number({ message: '请输入有效的 SSH 端口' })
    .int('端口必须为整数')
    .min(1, '端口范围为 1 - 65535')
    .max(65535, '端口范围为 1 - 65535'),
  ssh_user: z.string().min(1, '请输入 SSH 用户名'),
  ssh_password: z.string().min(1, '请输入 SSH 密码'),
});

export type CreateServerFormInput = z.infer<typeof CreateServerFormSchema>;

export interface ServerCreatePayload {
  name: string;
  ip: string;
  domain: string | null;
  ssh_port: number;
  ssh_user: string;
  ssh_password: string;
}

export const ServerCreateResponseSchema = z.object({
  id: z.number().int(),
});

export const ServerHealthResponseSchema = z.object({
  server_id: z.number().int(),
  cost: z.number(),
  is_reachable: z.boolean(),
});

export type ServerHealthResponse = z.infer<typeof ServerHealthResponseSchema>;
