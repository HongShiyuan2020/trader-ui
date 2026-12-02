import {
  Cpu,
  FileCode2,
  KeyRound,
  LayoutDashboard,
  Package,
  Server,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navigationConfig: NavGroup[] = [
  {
    label: '基础设施',
    items: [
      {
        title: '概览仪表盘',
        href: '/',
        icon: LayoutDashboard,
      },
      {
        title: '服务器管理',
        href: '/servers',
        icon: Server,
      },
      {
        title: '节点管理',
        href: '/nodes',
        icon: Cpu,
      },
    ],
  },
  {
    label: '运营与安全',
    items: [
      {
        title: '套餐管理',
        href: '/plans',
        icon: Package,
      },
      {
        title: '用户管理',
        href: '/users',
        icon: Users,
      },
      {
        title: 'SSH 密钥',
        href: '/ssh-keys',
        icon: KeyRound,
      },
      {
        title: '脚本管理',
        href: '/scripts',
        icon: FileCode2,
      },
    ],
  },
];

export const routeTitleMap: Record<string, string> = {
  '/': '概览仪表盘',
  '/servers': '服务器管理',
  '/nodes': '节点管理',
  '/plans': '套餐管理',
  '/users': '用户管理',
  '/ssh-keys': 'SSH 密钥',
  '/scripts': '脚本管理',
};
