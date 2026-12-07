import { z } from 'zod';
import { NodeSchema, NodeStatusSchema } from '@/features/nodes/schemas/node.schema';
import { createPageSchema } from '@/types/api';

export const PlanSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  total: z.number().int(),
});

export type Plan = z.infer<typeof PlanSchema>;

export const PlanPageNodeSchema = z.object({
  id: z.number().int().nullable(),
  usage: z.number().int().nullable(),
  name: z.string().nullable(),
  typ: z.string().nullable(),
  status: NodeStatusSchema.nullable(),
});

export type PlanPageNode = z.infer<typeof PlanPageNodeSchema>;

export const PlanPageElmSchema = z.object({
  plan_info: PlanSchema,
  nodes: z.array(PlanPageNodeSchema),
});

export type PlanPageElm = z.infer<typeof PlanPageElmSchema>;

export const PlanPageResponseSchema = createPageSchema(PlanPageElmSchema);
export const UserPlanPageResponseSchema = createPageSchema(PlanSchema);
export const PlanNodePageResponseSchema = createPageSchema(NodeSchema);

export interface NodeUsageInput {
  id: number;
  usage: number | null;
}

export const CreatePlanSchema = z.object({
  name: z.string().min(1, '请输入套餐名称').max(64),
  total: z.number({ message: '请输入有效的配额总量' }).int('配额必须为整数').min(1, '配额需大于 0'),
});

export type CreatePlanFormInput = z.infer<typeof CreatePlanSchema>;

export interface PlanCreatePayload {
  name: string;
  total: number;
  nodes: NodeUsageInput[];
}

export const PlanCreateResponseSchema = z.object({
  id: z.number().int(),
});

export interface PlanSubscribePayload {
  uid: number | null;
  pid: number;
}

export const PlanSubscribeResponseSchema = z.object({
  success: z.boolean(),
});
