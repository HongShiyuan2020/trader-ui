import { Activity, DollarSign, Layers, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/data-display/page-header';
import { StatCard } from '@/components/data-display/stat-card';
import { LoadingScreen } from '@/components/feedback/loading-screen';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDashboardOverviewQuery } from '@/features/dashboard/api/dashboard.api';

export function DashboardPage() {
  const { data, isLoading, isError, error } = useDashboardOverviewQuery();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isError || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>数据加载失败</CardTitle>
          <CardDescription>
            {error instanceof Error ? error.message : '无法获取概览数据，请稍后重试。'}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="概览仪表盘"
        description="实时监控策略运行状态、今日成交与系统基础设施健康度。"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="累计净收益"
          value={data.totalPnl}
          delta={data.pnlDelta}
          deltaType="positive"
          icon={DollarSign}
          description="较昨日"
        />
        <StatCard
          title="运行中策略"
          value={`${data.activeStrategies} / ${data.totalStrategies}`}
          icon={Layers}
          description="当前在线实例"
        />
        <StatCard
          title="今日委托笔数"
          value={data.dailyOrders.toLocaleString()}
          delta={data.ordersDelta}
          deltaType="positive"
          icon={Activity}
          description="较过去 7 日均值"
        />
        <StatCard
          title="风控额度使用率"
          value={data.riskUtilization}
          icon={ShieldAlert}
          description="处于安全阈值内"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>最近执行记录</CardTitle>
            <CardDescription>最新策略发出的交易委托与回执状态</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>策略</TableHead>
                  <TableHead>标的</TableHead>
                  <TableHead>方向</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-medium">{event.strategyName}</TableCell>
                    <TableCell>{event.symbol}</TableCell>
                    <TableCell>
                      <Badge variant={event.side === 'BUY' ? 'default' : 'secondary'}>
                        {event.side}
                      </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums">{event.amount}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          event.status === 'FILLED'
                            ? 'outline'
                            : event.status === 'REJECTED'
                              ? 'destructive'
                              : 'secondary'
                        }
                      >
                        {event.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground tabular-nums">
                      {event.timestamp}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>节点服务状态</CardTitle>
            <CardDescription>行情网关与撮合通道延迟监控</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.services.map((service) => (
              <div
                key={service.name}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{service.name}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    延迟 {service.latencyMs} ms
                  </p>
                </div>
                <Badge variant={service.status === 'healthy' ? 'outline' : 'destructive'}>
                  {service.status === 'healthy' ? '正常' : '波动'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
