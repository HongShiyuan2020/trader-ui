import { Link } from 'react-router';
import { Activity, Cpu, Package, Radio, Server, Users } from 'lucide-react';
import { PageHeader } from '@/components/data-display/page-header';
import { StatCard } from '@/components/data-display/stat-card';
import { LoadingScreen } from '@/components/feedback/loading-screen';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useBackendHealthQuery } from '@/features/dashboard/api/health.api';
import { useNodesQuery } from '@/features/nodes/api/nodes.api';
import { nodeStatusMeta } from '@/features/nodes/schemas/node.schema';
import { usePlansQuery } from '@/features/plans/api/plans.api';
import { useServersQuery } from '@/features/servers/api/servers.api';
import { useUsersQuery } from '@/features/users/api/users.api';
import { useWsStore } from '@/hooks/use-realtime-ws';

export function DashboardPage() {
  const wsStatus = useWsStore((s) => s.status);
  const lastEventText = useWsStore((s) => s.lastEventText);
  const errorLogs = useWsStore((s) => s.errorLogs);
  const openErrorDialog = useWsStore((s) => s.openErrorDialog);

  const healthQuery = useBackendHealthQuery();
  const serversQuery = useServersQuery({ page: 1, size: 5 });
  const nodesQuery = useNodesQuery({ page: 1, size: 5 });
  const plansQuery = usePlansQuery({ page: 1, size: 1 });
  const usersQuery = useUsersQuery({ page: 1, size: 1 });

  const isInitialLoading =
    serversQuery.isLoading && nodesQuery.isLoading && plansQuery.isLoading && usersQuery.isLoading;

  if (isInitialLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="概览仪表盘"
        description="实时汇总服务器、节点部署、订阅套餐与后台服务运行状态。"
        actions={
          <Badge variant={healthQuery.isSuccess ? 'outline' : 'destructive'} className="gap-1.5">
            <Activity className="size-3.5" />
            {healthQuery.isSuccess
              ? `API 在线 (${healthQuery.data})`
              : healthQuery.isLoading
                ? 'API 检测中...'
                : 'API 未连接'}
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="服务器总数"
          value={String(serversQuery.data?.total ?? 0)}
          icon={Server}
          description="已托管主机数量"
        />
        <StatCard
          title="代理节点总数"
          value={String(nodesQuery.data?.total ?? 0)}
          icon={Cpu}
          description="含 hysteria2 部署实例"
        />
        <StatCard
          title="订阅套餐数"
          value={String(plansQuery.data?.total ?? 0)}
          icon={Package}
          description="当前可用套餐规格"
        />
        <StatCard
          title="平台用户数"
          value={String(usersQuery.data?.total ?? 0)}
          icon={Users}
          description="已注册控制台账号"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>最近部署节点</CardTitle>
              <CardDescription>来自 `/api/node/page` 的最新节点记录</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/nodes">查看全部</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {nodesQuery.data?.data.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>节点名称</TableHead>
                    <TableHead>服务器 ID</TableHead>
                    <TableHead>脚本 ID</TableHead>
                    <TableHead>协议</TableHead>
                    <TableHead className="text-right">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {nodesQuery.data.data.map((node) => {
                    const meta = nodeStatusMeta[node.status];
                    return (
                      <TableRow key={node.id}>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          #{node.id}
                        </TableCell>
                        <TableCell className="font-medium">{node.name}</TableCell>
                        <TableCell className="font-mono text-xs">
                          Server #{node.server_id}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          Script #{node.script_id}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{node.node_type}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">暂无节点数据</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>实时通道与快捷入口</CardTitle>
            <CardDescription>已通过 `/ws?token=...` 监听服务端异步部署状态推送</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 rounded-lg border p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Radio className="size-4 text-muted-foreground" />
                  WebSocket (`/ws`)
                </span>
                <Badge
                  variant={
                    wsStatus === 'connected'
                      ? 'outline'
                      : wsStatus === 'disconnected'
                        ? 'destructive'
                        : 'secondary'
                  }
                >
                  {wsStatus === 'connected'
                    ? '已连接'
                    : wsStatus === 'connecting'
                      ? '连接中'
                      : wsStatus === 'mock'
                        ? 'Mock 模式'
                        : '未连接'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {lastEventText ?? '等待节点部署事件（NodeCreateStatus）...'}
              </p>
              {errorLogs.length ? (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="w-full text-destructive"
                  onClick={() => openErrorDialog(errorLogs[0])}
                >
                  查看最近部署错误日志 ({errorLogs.length})
                </Button>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" size="sm" asChild>
                <Link to="/servers">服务器管理</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link to="/nodes">节点管理</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link to="/plans">套餐管理</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link to="/scripts">脚本管理</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link to="/users">用户管理</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link to="/ssh-keys">SSH 密钥</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
