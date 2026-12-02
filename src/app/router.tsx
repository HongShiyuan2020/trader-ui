import { Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation } from 'react-router';
import { AdminLayout } from '@/app/layouts/admin-layout';
import { AuthLayout } from '@/app/layouts/auth-layout';
import { RouteErrorFallback } from '@/components/errors/error-boundary';
import { LoadingScreen } from '@/components/feedback/loading-screen';
import { useAuthStore } from '@/stores/auth-store';

function ProtectedRoute() {
  const token = useAuthStore((s) => s.token);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Outlet />
    </Suspense>
  );
}

function PublicOnlyRoute() {
  const token = useAuthStore((s) => s.token);

  if (token) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: '/login',
            lazy: async () => {
              const { LoginPage } = await import('@/features/auth/pages/login-page');
              return { Component: LoginPage };
            },
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            path: '/',
            lazy: async () => {
              const { DashboardPage } = await import('@/features/dashboard/pages/dashboard-page');
              return { Component: DashboardPage };
            },
          },
          {
            path: '/servers',
            lazy: async () => {
              const { ServersPage } = await import('@/features/servers/pages/servers-page');
              return { Component: ServersPage };
            },
          },
          {
            path: '/nodes',
            lazy: async () => {
              const { NodesPage } = await import('@/features/nodes/pages/nodes-page');
              return { Component: NodesPage };
            },
          },
          {
            path: '/plans',
            lazy: async () => {
              const { PlansPage } = await import('@/features/plans/pages/plans-page');
              return { Component: PlansPage };
            },
          },
          {
            path: '/users',
            lazy: async () => {
              const { UsersPage } = await import('@/features/users/pages/users-page');
              return { Component: UsersPage };
            },
          },
          {
            path: '/ssh-keys',
            lazy: async () => {
              const { SSHKeysPage } = await import('@/features/ssh-keys/pages/ssh-keys-page');
              return { Component: SSHKeysPage };
            },
          },
          {
            path: '/scripts',
            lazy: async () => {
              const { ScriptsPage } = await import('@/features/scripts/pages/scripts-page');
              return { Component: ScriptsPage };
            },
          },
          {
            path: '*',
            lazy: async () => {
              const { NotFoundPage } = await import('@/features/system/pages/not-found-page');
              return { Component: NotFoundPage };
            },
          },
        ],
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
