import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useTheme } from 'next-themes';
import { LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, ServerCog, Sun } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { env } from '@/config/env';
import { navigationConfig, routeTitleMap } from '@/config/navigation';
import { NodeDeployErrorDialog } from '@/features/nodes/components/node-deploy-error-dialog';
import { useRealtimeWs, useWsStore } from '@/hooks/use-realtime-ws';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useUiStore } from '@/stores/ui-store';

function SidebarNav({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {navigationConfig.map((group) => (
        <div key={group.label} className="space-y-1.5">
          {!collapsed ? (
            <div className="px-2.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {group.label}
            </div>
          ) : (
            <Separator className="mx-auto w-6" />
          )}

          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const linkNode = (
                <NavLink
                  key={item.href}
                  to={item.href}
                  end={item.href === '/'}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                      collapsed && 'justify-center px-2',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                    )
                  }
                >
                  <Icon className="size-4 shrink-0" />
                  {!collapsed ? <span className="flex-1 truncate">{item.title}</span> : null}
                </NavLink>
              );

              if (!collapsed) return linkNode;

              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
                  <TooltipContent side="right">{item.title}</TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function AdminLayout() {
  useRealtimeWs();

  const [mobileOpen, setMobileOpen] = useState(false);
  const { sidebarCollapsed, toggleSidebar } = useUiStore();
  const { user, clearSession } = useAuthStore();
  const wsStatus = useWsStore((s) => s.status);
  const { resolvedTheme, setTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle = routeTitleMap[location.pathname] ?? '控制台';
  const initials = user?.name?.slice(0, 2).toUpperCase() ?? 'AD';

  const handleLogout = () => {
    clearSession();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-muted/30 text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 md:flex',
          sidebarCollapsed ? 'w-16' : 'w-60',
        )}
      >
        <div
          className={cn(
            'flex h-14 items-center border-b border-sidebar-border px-4',
            sidebarCollapsed && 'justify-center px-2',
          )}
        >
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ServerCog className="size-4" />
            </div>
            {!sidebarCollapsed ? <span className="truncate">{env.VITE_APP_NAME}</span> : null}
          </Link>
        </div>

        <SidebarNav collapsed={sidebarCollapsed} />
      </aside>

      {/* Mobile Navigation Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="border-b px-4 py-3 text-left">
            <SheetTitle className="flex items-center gap-2 text-base">
              <ServerCog className="size-4" />
              {env.VITE_APP_NAME}
            </SheetTitle>
          </SheetHeader>
          <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 lg:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon-sm"
              className="md:hidden"
              aria-label="打开菜单"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon-sm"
              className="hidden md:inline-flex"
              aria-label={sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'}
              onClick={toggleSidebar}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </Button>

            <Separator orientation="vertical" className="h-4" />

            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden sm:inline-flex">
                  <BreadcrumbLink asChild>
                    <Link to="/">控制台</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground sm:flex">
                  <span
                    className={cn(
                      'size-2 rounded-full',
                      wsStatus === 'connected' && 'bg-emerald-500',
                      wsStatus === 'connecting' && 'animate-pulse bg-amber-500',
                      wsStatus === 'mock' && 'bg-sky-500',
                      wsStatus === 'disconnected' && 'bg-muted-foreground/40',
                    )}
                  />
                  <span>
                    {wsStatus === 'connected'
                      ? 'WS 实时在线'
                      : wsStatus === 'connecting'
                        ? 'WS 连接中'
                        : wsStatus === 'mock'
                          ? 'Mock 模式'
                          : 'WS 未连接'}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent>服务端 WebSocket 状态推送通道</TooltipContent>
            </Tooltip>

            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="切换主题"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            >
              {resolvedTheme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 gap-2 px-2">
                  <Avatar className="size-6">
                    <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium sm:inline">
                    {user?.name ?? '管理员'}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm leading-none font-medium">{user?.name ?? '管理员'}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      User ID: #{user?.id ?? '-'}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/users">用户管理</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/ssh-keys">SSH 密钥</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/scripts">脚本管理</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="mr-2 size-4" />
                  退出登录
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      <NodeDeployErrorDialog />
    </div>
  );
}
