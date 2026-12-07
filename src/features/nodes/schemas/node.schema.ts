import { z } from 'zod';
import { createPageSchema } from '@/types/api';

/**
 * Matches backend `NodeStatus` enum:
 * 0 = Inited, 1 = Created, 2 = FailedCreated, 3 = Running, 4 = Stoped
 */
export const NodeStatusSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);

export type NodeStatus = z.infer<typeof NodeStatusSchema>;

export const nodeStatusMeta: Record<
  NodeStatus,
  { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
  0: { label: '初始化中', variant: 'secondary' },
  1: { label: '已部署', variant: 'outline' },
  2: { label: '部署失败', variant: 'destructive' },
  3: { label: '运行中', variant: 'default' },
  4: { label: '已停止', variant: 'outline' },
};

export const NodeSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  server_id: z.number().int(),
  node_type: z.string(),
  script_id: z.number().int(),
  status: NodeStatusSchema,
});

export type NodeItem = z.infer<typeof NodeSchema>;

export const NodePageResponseSchema = createPageSchema(NodeSchema);
export type NodePageResponse = z.infer<typeof NodePageResponseSchema>;

export const CreateNodeSchema = z.object({
  server_id: z.number({ message: '请选择目标服务器' }).int().positive('请选择目标服务器'),
  node_name: z.string().min(1, '请输入节点名称').max(64),
  node_type: z.string().min(1, '请选择节点协议类型'),
  script_id: z.number({ message: '请选择初始化脚本' }).int().positive('请选择初始化脚本'),
  key_id: z.number({ message: '请选择 SSH 密钥' }).int().positive('请选择 SSH 密钥'),
});

export type CreateNodeInput = z.infer<typeof CreateNodeSchema>;

export const NodeCreateResponseSchema = z.object({
  id: z.number().int(),
});
