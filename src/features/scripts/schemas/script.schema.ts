import { z } from 'zod';
import { createPageSchema } from '@/types/api';

/**
 * Matches backend `ScriptType` enum (`0 = SHELL`)
 */
export const ScriptTypeSchema = z.literal(0);
export type ScriptType = z.infer<typeof ScriptTypeSchema>;

export const scriptTypeLabel: Record<ScriptType, string> = {
  0: 'Shell',
};

export const ScriptItemSchema = z.object({
  id: z.number().int(),
  typ: ScriptTypeSchema,
  name: z.string(),
  script: z.string(),
});

export type ScriptItem = z.infer<typeof ScriptItemSchema>;

export const ScriptPageResponseSchema = createPageSchema(ScriptItemSchema);

export const CreateScriptSchema = z.object({
  name: z.string().min(1, '请输入脚本名称').max(64, '脚本名称不能超过 64 个字符'),
  typ: ScriptTypeSchema,
  script: z.string().min(1, '请输入脚本内容'),
});

export type CreateScriptInput = z.infer<typeof CreateScriptSchema>;

export interface ScriptUpdatePayload extends CreateScriptInput {
  id: number;
}

export const ScriptMutationResponseSchema = z.object({
  id: z.number().int(),
});
