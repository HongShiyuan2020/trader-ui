import { z } from 'zod';
import { createPaginatedSchema } from '@/types/api';

export const StrategyStatusSchema = z.enum(['running', 'paused', 'stopped']);
export type StrategyStatus = z.infer<typeof StrategyStatusSchema>;

export const StrategyMarketSchema = z.enum(['SPOT', 'FUTURES', 'OPTIONS']);
export type StrategyMarket = z.infer<typeof StrategyMarketSchema>;

export const StrategySchema = z.object({
  id: z.string(),
  name: z.string().min(2),
  symbol: z.string().min(2),
  market: StrategyMarketSchema,
  status: StrategyStatusSchema,
  pnlPercent: z.number(),
  maxAllocation: z.number().positive(),
  updatedAt: z.string(),
});

export type Strategy = z.infer<typeof StrategySchema>;

export const StrategyListResponseSchema = createPaginatedSchema(StrategySchema);
export type StrategyListResponse = z.infer<typeof StrategyListResponseSchema>;

export const CreateStrategySchema = z.object({
  name: z.string().min(2, '策略名称至少 2 个字符').max(40, '策略名称不超过 40 个字符'),
  symbol: z
    .string()
    .min(3, '请输入有效的交易对，例如 BTC/USDT')
    .max(20)
    .transform((v) => v.trim().toUpperCase()),
  market: StrategyMarketSchema,
  maxAllocation: z
    .number({ message: '请输入有效的资金上限' })
    .min(1000, '最小资金上限为 1,000 USDT')
    .max(10_000_000, '单策略资金上限不可超过 10,000,000 USDT'),
});

export type CreateStrategyInput = z.infer<typeof CreateStrategySchema>;

export interface StrategyListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: StrategyStatus | 'all';
}
