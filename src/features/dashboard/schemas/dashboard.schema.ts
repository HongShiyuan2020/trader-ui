import { z } from 'zod';

export const RecentEventSchema = z.object({
  id: z.string(),
  strategyName: z.string(),
  symbol: z.string(),
  side: z.enum(['BUY', 'SELL']),
  amount: z.string(),
  status: z.enum(['FILLED', 'PENDING', 'REJECTED']),
  timestamp: z.string(),
});

export const ServiceHealthSchema = z.object({
  name: z.string(),
  latencyMs: z.number(),
  status: z.enum(['healthy', 'degraded']),
});

export const DashboardOverviewSchema = z.object({
  totalPnl: z.string(),
  pnlDelta: z.string(),
  activeStrategies: z.number().int(),
  totalStrategies: z.number().int(),
  dailyOrders: z.number().int(),
  ordersDelta: z.string(),
  riskUtilization: z.string(),
  recentEvents: z.array(RecentEventSchema),
  services: z.array(ServiceHealthSchema),
});

export type DashboardOverview = z.infer<typeof DashboardOverviewSchema>;
