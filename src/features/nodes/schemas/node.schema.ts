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

export const NodeSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  server_id: z.number().int(),
  node_type: z.string(),
  status: NodeStatusSchema,
});

export type NodeItem = z.infer<typeof NodeSchema>;

export const NodePageResponseSchema = createPageSchema(NodeSchema);
export type NodePageResponse = z.infer<typeof NodePageResponseSchema>;

export const CreateNodeSchema = z.object({
  server_id: z.number({ message: '请选择目标服务器' }).int().positive('请选择目标服务器'),
  node_name: z.string().min(1, '请输入节点名称').max(64),
  node_type: z.string().min(1, '请选择节点协议类型'),
});

export type CreateNodeInput = z.infer<typeof CreateNodeSchema>;

export const NodeCreateResponseSchema = z.object({
  id: z.number().int(),
});
