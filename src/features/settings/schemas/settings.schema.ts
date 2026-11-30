import { z } from 'zod';

export const WorkspaceSettingsSchema = z.object({
  platformName: z.string().min(2, '平台名称至少 2 个字符'),
  maxDailyDrawdownPct: z
    .number({ message: '请输入数字' })
    .min(0.5, '最小回撤阈值 0.5%')
    .max(50, '最大回撤阈值 50%'),
  autoHaltOnBreach: z.boolean(),
  alertWebhookUrl: z.union([z.url('请输入合法的 Webhook URL'), z.literal('')]),
});

export type WorkspaceSettings = z.infer<typeof WorkspaceSettingsSchema>;
