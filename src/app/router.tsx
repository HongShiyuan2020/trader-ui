import { Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation } from 'react-router';
import { RouteErrorFallback } from '@/components/errors/error-boundary';
import { LoadingScreen } from '@/components/feedback/loading-screen';
import { AdminLayout } from '@/app/layouts/admin-layout';
import { AuthLayout } from '@/app/layouts/auth-layout';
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
            path: '/strategies',
            lazy: async () => {
              const { StrategiesPage } =
                await import('@/features/strategies/pages/strategies-page');
              return { Component: StrategiesPage };
            },
          },
          {
            path: '/risk',
            lazy: async () => {
              const { RiskPage } = await import('@/features/system/pages/risk-page');
              return { Component: RiskPage };
            },
          },
          {
            path: '/logs',
            lazy: async () => {
              const { LogsPage } = await import('@/features/system/pages/logs-page');
              return { Component: LogsPage };
            },
          },
          {
            path: '/settings',
            lazy: async () => {
              const { SettingsPage } = await import('@/features/settings/pages/settings-page');
              return { Component: SettingsPage };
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
