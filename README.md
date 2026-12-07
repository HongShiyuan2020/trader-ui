# Trader Console (`trader-ui`)

基于 **React + TypeScript + Zod + React Router + Fetch + shadcn/ui** 构建的管理平台前端，对接 `../trader`（Axum Rust 后端）中 `src/handler` 提供的全量管理接口，使用 **pnpm** 管理依赖。

## 对接的后端接口

开发服务器（[vite.config.ts](file:///Users/syhong/Code/trader-ui/vite.config.ts)）已配置代理将 `/api`、`/health`、`/ws` 转发至 `http://127.0.0.1:8081`：

| 模块 | 接口 | 前端页面 |
| --- | --- | --- |
| 认证 | `POST /api/login` | `/login` |
| 健康检查 & WS | `GET /health`、`WS /ws?token=...` | `/`（概览仪表盘 & 全局状态同步） |
| 服务器管理 | `GET /api/server/page`、`POST /api/server/create`、`GET /api/server/health/{server_id}` | `/servers` |
| 节点管理 | `GET /api/node/page`、`POST /api/node/create`（关联 `script_id` 与 `key_id`） | `/nodes` |
| 套餐管理 | `GET /api/plan/page`、`POST /api/plan/create`、`POST /api/plan/subscribe`、`GET /api/plan/node/page` | `/plans` |
| 用户管理 | `GET /api/user/page`、`POST /api/user/create`、`GET /api/plan/user/page` | `/users` |
| SSH 密钥 | `GET /api/ssh/key/page`、`POST /api/ssh/key/create`（仅 `user_id = 1`） | `/ssh-keys` |
| 脚本管理 | `GET /api/script/page`、`POST /api/script/create`、`POST /api/script/update`（仅 `user_id = 1`） | `/scripts` |

## 技术栈与设计

- **框架与构建**: React 19, TypeScript 6, Vite 8
- **UI 与样式**: Tailwind CSS v4 + shadcn/ui (`radix-nova`) + Lucide Icons + Sonner Toast + `next-themes`
- **路由**: React Router (`createBrowserRouter` + 懒加载 + `ProtectedRoute` / `PublicOnlyRoute`)
- **校验与表单**: Zod v4 + React Hook Form (`@hookform/resolvers/zod`)
- **数据层**: 原生 `fetch`（[src/lib/api-client.ts](file:///Users/syhong/Code/trader-ui/src/lib/api-client.ts)）+ TanStack Query + TanStack Table v9 + Zustand 会话管理

## 常用命令

```bash
# 安装依赖
pnpm install

# 启动开发服务器（默认通过 Vite 代理直连 http://127.0.0.1:8081；如需离线演示可将 .env 中 VITE_ENABLE_MOCK 改为 true）
pnpm dev

# 类型检查 / 代码检查 / 格式化 / 生产构建
pnpm typecheck
pnpm lint
pnpm format
pnpm build
```
