import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { DashboardOverviewSchema } from '@/features/dashboard/schemas/dashboard.schema';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  overview: () => [...dashboardKeys.all, 'overview'] as const,
};

export function useDashboardOverviewQuery() {
  return useQuery({
    queryKey: dashboardKeys.overview(),
    queryFn: ({ signal }) =>
      apiClient.get('/dashboard/overview', {
        signal,
        schema: DashboardOverviewSchema,
      }),
  });
}
