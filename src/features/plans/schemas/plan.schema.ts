import { z } from 'zod';
import { createPageSchema } from '@/types/api';

export const PlanSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  total: z.number().int(),
});

export type Plan = z.infer<typeof PlanSchema>;

export const PlanPageResponseSchema = createPageSchema(PlanSchema);

export const CreatePlanSchema = z.object({
  name: z.string().min(1, '请输入套餐名称').max(64),
  total: z.number({ message: '请输入有效的配额总量' }).int('配额必须为整数').min(1, '配额需大于 0'),
});

export type CreatePlanInput = z.infer<typeof CreatePlanSchema>;

export const PlanCreateResponseSchema = z.object({
  id: z.number().int(),
});
