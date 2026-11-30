# Trader Admin Platform (`trader-ui`)

基于 **React + TypeScript + Zod + React Router + Fetch + shadcn/ui** 构建的企业级管理平台脚手架，采用 **pnpm** 管理依赖。

## 技术栈

- **框架与构建**: React 19, TypeScript 7, Vite 8
- **路由**: React Router (`createBrowserRouter` + 路由懒加载 + 权限守卫)
- **UI 与样式**: Tailwind CSS v4 + shadcn/ui (Radix Nova) + Lucide Icons + Sonner Toast
- **状态管理**:
  - **服务端状态**: TanStack Query (`@tanstack/react-query`)
  - **客户端全局状态**: Zustand (`persist` 持久化会话与侧边栏状态)
- **数据校验与表单**: Zod v4 + React Hook Form (`@hookform/resolvers/zod`)
- **表格引擎**: TanStack Table v9 (`@tanstack/react-table`)
- **网络层**: 原生 `fetch` 封装 (`src/lib/api-client.ts`)，集成超时控制、Bearer Token 注入、401 自动登出及 Zod 运行时响应校验

## 目录结构（Feature-Based / Bulletproof React）

遵循单向依赖原则：`app -> features -> components / lib / stores / config / types`（禁止 `features` 之间横向直接耦合）。

```text
src/
├── app/                     # 应用装配层：Providers、Data Router、全局布局
│   ├── index.tsx
│   ├── provider.tsx         # ErrorBoundary / Theme / QueryClient / Tooltip / Toaster
│   ├── router.tsx           # 路由表、ProtectedRoute / PublicOnlyRoute、懒加载
│   └── layouts/
│       ├── admin-layout.tsx # 响应式侧边栏、顶部栏、面包屑、主题切换、用户菜单
│       └── auth-layout.tsx  # 登录认证布局
├── config/                  # 全局配置（Zod 校验环境变量、导航菜单配置）
│   ├── env.ts
│   └── navigation.ts
├── lib/                     # 基础设施封装
│   ├── api-client.ts        # 原生 fetch + Zod 校验 + AbortController 超时 + ApiError
│   ├── mock-adapter.ts      # 本地开发 Mock 传输层（VITE_ENABLE_MOCK=true 时启用）
│   ├── query-client.ts      # TanStack Query 默认策略
│   └── utils.ts             # cn() 等通用工具
├── components/              # 跨模块共享 UI 组件
│   ├── ui/                  # shadcn/ui 基础原语
│   ├── data-display/        # PageHeader / StatCard / DataTable
│   ├── errors/              # AppErrorBoundary / RouteErrorFallback
│   └── feedback/            # LoadingScreen / EmptyState / ConfirmDialog
├── features/                # 按业务域自治隔离的功能模块
│   ├── auth/                # 登录认证（schema / api / page）
│   ├── dashboard/           # 概览仪表盘
│   ├── strategies/          # 策略管理（完整 CRUD + 搜索筛选 + 分页 + 弹窗表单）
│   ├── settings/            # 系统设置（风控配置 + 外观主题）
│   └── system/              # 实时风控 / 执行日志 / 404 占位页
├── hooks/                   # 通用 React Hooks
├── stores/                  # 客户端状态（Zustand）
└── types/                   # 通用分页与 API 契约 Schema
```

## 核心设计模式

1. **Schema-First（契约驱动开发）**: 所有 API 响应、表单输入与环境变量均先定义 Zod Schema，再通过 `z.infer` 推导 TypeScript 类型，保证编译期类型与运行时校验单一数据源（Single Source of Truth）。
2. **服务端状态与客户端状态分离**: 异步接口缓存、轮询与失效刷新交由 TanStack Query；认证令牌与 UI 偏好交由 Zustand 管理。
3. **统一错误归一化 (`ApiError`)**: 统一区分 HTTP 状态异常、超时/取消与 Zod 契约漂移错误，配合 ErrorBoundary 与 Toast 进行分级提示。
4. **开发期 Mock 无侵入切换**: 通过 `.env` 中 `VITE_ENABLE_MOCK=true/false` 控制是否拦截 `apiClient` 请求，真实联调时关闭即可直接走 `fetch` 真实请求，且全程保留 Zod 校验链路。

## 常用命令

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 类型检查
pnpm typecheck

# 代码规范检查与格式化
pnpm lint
pnpm format

# 生产构建
pnpm build
```
