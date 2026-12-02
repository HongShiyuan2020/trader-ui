import { useState } from 'react';
import { Link } from 'react-router';
import { Activity, Cpu, Package, Radio, Server, Users } from 'lucide-react';
import { toast } from 'sonner';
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
import type { NodeStatus } from '@/features/nodes/schemas/node.schema';
import { usePlansQuery } from '@/features/plans/api/plans.api';
import { useServersQuery } from '@/features/servers/api/servers.api';
import { useUsersQuery } from '@/features/users/api/users.api';

const nodeStatusLabel: Record<NodeStatus, string> = {
  0: '初始化中',
  1: '已部署',
  2: '部署失败',
  3: '运行中',
  4: '已停止',
};

export function DashboardPage() {
  const [wsStatus, setWsStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [wsReply, setWsReply] = useState<string | null>(null);

  const healthQuery = useBackendHealthQuery();
  const serversQuery = useServersQuery({ page: 1, size: 5 });
  const nodesQuery = useNodesQuery({ page: 1, size: 5 });
  const plansQuery = usePlansQuery({ page: 1, size: 1 });
  const usersQuery = useUsersQuery({ page: 1, size: 1 });

  const handleTestWs = () => {
    setWsStatus('testing');
    setWsReply(null);
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}/ws`);
    const timer = globalThis.setTimeout(() => {
      socket.close();
      setWsStatus('error');
      toast.error('WebSocket 连接超时');
    }, 5000);

    socket.onopen = () => {
      socket.send('ping');
    };
    socket.onmessage = (event) => {
      globalThis.clearTimeout(timer);
      setWsStatus('ok');
      setWsReply(String(event.data));
      socket.close();
      toast.success(`WebSocket 响应正常: ${String(event.data)}`);
    };
    socket.onerror = () => {
      globalThis.clearTimeout(timer);
      setWsStatus('error');
      toast.error('WebSocket 连接失败');
    };
  };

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
                    <TableHead>协议</TableHead>
                    <TableHead className="text-right">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {nodesQuery.data.data.map((node) => (
                    <TableRow key={node.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        #{node.id}
                      </TableCell>
                      <TableCell className="font-medium">{node.name}</TableCell>
                      <TableCell className="font-mono text-xs">Server #{node.server_id}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{node.node_type}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={node.status === 2 ? 'destructive' : 'secondary'}>
                          {nodeStatusLabel[node.status]}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">暂无节点数据</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>快速导航与通道检测</CardTitle>
            <CardDescription>验证 `/health` 与 `/ws` 实时通道连通性</CardDescription>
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
                    wsStatus === 'ok'
                      ? 'outline'
                      : wsStatus === 'error'
                        ? 'destructive'
                        : 'secondary'
                  }
                >
                  {wsStatus === 'ok'
                    ? `已响应: ${wsReply}`
                    : wsStatus === 'testing'
                      ? '连接中'
                      : wsStatus === 'error'
                        ? '失败'
                        : '待测试'}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={wsStatus === 'testing'}
                onClick={handleTestWs}
              >
                发送测试消息
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" size="sm" asChild>
                <Link to="/servers">服务器管理</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link to="/plans">套餐管理</Link>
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
