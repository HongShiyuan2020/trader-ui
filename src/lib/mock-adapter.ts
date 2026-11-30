import type { DashboardOverview } from '@/features/dashboard/schemas/dashboard.schema';
import type { WorkspaceSettings } from '@/features/settings/schemas/settings.schema';
import type { Strategy, StrategyStatus } from '@/features/strategies/schemas/strategy.schema';

const delay = (ms: number) => new Promise((resolve) => globalThis.setTimeout(resolve, ms));

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

let mockStrategies: Strategy[] = [
  {
    id: 'str-101',
    name: 'BTC 现货网格 v2',
    symbol: 'BTC/USDT',
    market: 'SPOT',
    status: 'running',
    pnlPercent: 14.82,
    maxAllocation: 120000,
    updatedAt: '2026-11-30 17:45',
  },
  {
    id: 'str-102',
    name: 'ETH 资金费率套利',
    symbol: 'ETH/USDT',
    market: 'FUTURES',
    status: 'running',
    pnlPercent: 8.34,
    maxAllocation: 250000,
    updatedAt: '2026-11-30 17:30',
  },
  {
    id: 'str-103',
    name: 'SOL 趋势突破 Alpha',
    symbol: 'SOL/USDT',
    market: 'FUTURES',
    status: 'paused',
    pnlPercent: -2.15,
    maxAllocation: 60000,
    updatedAt: '2026-11-30 16:12',
  },
  {
    id: 'str-104',
    name: 'BTC 波动率曲面做市',
    symbol: 'BTC-261225-C',
    market: 'OPTIONS',
    status: 'running',
    pnlPercent: 19.4,
    maxAllocation: 300000,
    updatedAt: '2026-11-30 15:50',
  },
  {
    id: 'str-105',
    name: 'ARB 跨所搬砖策略',
    symbol: 'ARB/USDT',
    market: 'SPOT',
    status: 'stopped',
    pnlPercent: 3.12,
    maxAllocation: 40000,
    updatedAt: '2026-11-29 22:08',
  },
  {
    id: 'str-106',
    name: 'BNB 中性对冲组合',
    symbol: 'BNB/USDT',
    market: 'FUTURES',
    status: 'running',
    pnlPercent: 6.75,
    maxAllocation: 150000,
    updatedAt: '2026-11-30 14:20',
  },
  {
    id: 'str-107',
    name: 'SUI 高频做市 Beta',
    symbol: 'SUI/USDT',
    market: 'SPOT',
    status: 'paused',
    pnlPercent: 1.08,
    maxAllocation: 35000,
    updatedAt: '2026-11-30 11:05',
  },
];

let mockSettings: WorkspaceSettings = {
  platformName: 'Trader Admin',
  maxDailyDrawdownPct: 5,
  autoHaltOnBreach: true,
  alertWebhookUrl: '',
};

const mockOverview = (): DashboardOverview => ({
  totalPnl: '+$48,920.50',
  pnlDelta: '+6.4%',
  activeStrategies: mockStrategies.filter((s) => s.status === 'running').length,
  totalStrategies: mockStrategies.length,
  dailyOrders: 1428,
  ordersDelta: '+12.3%',
  riskUtilization: '34.2%',
  recentEvents: [
    {
      id: 'evt-1',
      strategyName: 'BTC 现货网格 v2',
      symbol: 'BTC/USDT',
      side: 'BUY',
      amount: '$12,400',
      status: 'FILLED',
      timestamp: '18:04:12',
    },
    {
      id: 'evt-2',
      strategyName: 'ETH 资金费率套利',
      symbol: 'ETH/USDT',
      side: 'SELL',
      amount: '$28,150',
      status: 'FILLED',
      timestamp: '18:01:45',
    },
    {
      id: 'evt-3',
      strategyName: 'BTC 波动率曲面做市',
      symbol: 'BTC-261225-C',
      side: 'BUY',
      amount: '$9,600',
      status: 'PENDING',
      timestamp: '17:58:03',
    },
    {
      id: 'evt-4',
      strategyName: 'SOL 趋势突破 Alpha',
      symbol: 'SOL/USDT',
      side: 'SELL',
      amount: '$4,200',
      status: 'REJECTED',
      timestamp: '17:44:29',
    },
  ],
  services: [
    { name: '行情聚合网关 (WS)', latencyMs: 11, status: 'healthy' },
    { name: '统一订单路由 (OMS)', latencyMs: 24, status: 'healthy' },
    { name: '实时风控引擎 (RMS)', latencyMs: 8, status: 'healthy' },
  ],
});

export async function mockTransport(rawUrl: string, init: RequestInit): Promise<Response | null> {
  const url = new URL(rawUrl, 'http://localhost');
  const pathname = url.pathname.replace(/^\/api/, '');
  const method = (init.method ?? 'GET').toUpperCase();

  await delay(180);

  if (pathname === '/auth/login' && method === 'POST') {
    const body = init.body ? (JSON.parse(String(init.body)) as { email?: string }) : {};
    return jsonResponse({
      token: 'mock-jwt-token-trader-ui',
      user: {
        id: 'usr-001',
        name: '量化管理员',
        email: body.email ?? 'admin@trader.local',
        role: 'admin',
      },
    });
  }

  if (pathname === '/dashboard/overview' && method === 'GET') {
    return jsonResponse(mockOverview());
  }

  if (pathname === '/strategies' && method === 'GET') {
    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? 6));
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const status = url.searchParams.get('status');

    const filtered = mockStrategies.filter((item) => {
      const matchSearch =
        !search ||
        item.name.toLowerCase().includes(search) ||
        item.symbol.toLowerCase().includes(search);
      const matchStatus = !status || item.status === status;
      return matchSearch && matchStatus;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;

    return jsonResponse({
      items: filtered.slice(start, start + pageSize),
      meta: {
        page: safePage,
        pageSize,
        total,
        totalPages,
      },
    });
  }

  if (pathname === '/strategies' && method === 'POST') {
    const input = JSON.parse(String(init.body)) as Omit<
      Strategy,
      'id' | 'status' | 'pnlPercent' | 'updatedAt'
    >;
    const created: Strategy = {
      id: `str-${Date.now().toString().slice(-4)}`,
      name: input.name,
      symbol: input.symbol,
      market: input.market,
      maxAllocation: input.maxAllocation,
      status: 'paused',
      pnlPercent: 0,
      updatedAt: '刚刚',
    };
    mockStrategies = [created, ...mockStrategies];
    return jsonResponse(created, 201);
  }

  const strategyMatch = pathname.match(/^\/strategies\/([^/]+)$/);
  if (strategyMatch) {
    const id = strategyMatch[1];
    if (method === 'PATCH') {
      const body = JSON.parse(String(init.body)) as { status: StrategyStatus };
      const target = mockStrategies.find((s) => s.id === id);
      if (!target) {
        return jsonResponse({ message: '策略不存在', code: 'NOT_FOUND' }, 404);
      }
      target.status = body.status;
      target.updatedAt = '刚刚';
      return jsonResponse({ ...target });
    }

    if (method === 'DELETE') {
      mockStrategies = mockStrategies.filter((s) => s.id !== id);
      return new Response(null, { status: 204 });
    }
  }

  if (pathname === '/settings' && method === 'GET') {
    return jsonResponse(mockSettings);
  }

  if (pathname === '/settings' && method === 'PUT') {
    mockSettings = JSON.parse(String(init.body)) as WorkspaceSettings;
    return jsonResponse(mockSettings);
  }

  return null;
}
