import {
  Activity,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navigationConfig: NavGroup[] = [
  {
    label: '核心监控',
    items: [
      {
        title: '概览仪表盘',
        href: '/',
        icon: LayoutDashboard,
      },
      {
        title: '策略管理',
        href: '/strategies',
        icon: TrendingUp,
      },
      {
        title: '实时风控',
        href: '/risk',
        icon: ShieldCheck,
        badge: 'Beta',
      },
    ],
  },
  {
    label: '系统运维',
    items: [
      {
        title: '执行日志',
        href: '/logs',
        icon: Activity,
      },
      {
        title: '系统设置',
        href: '/settings',
        icon: Settings,
      },
    ],
  },
];

export const routeTitleMap: Record<string, string> = {
  '/': '概览仪表盘',
  '/strategies': '策略管理',
  '/risk': '实时风控',
  '/logs': '执行日志',
  '/settings': '系统设置',
};
