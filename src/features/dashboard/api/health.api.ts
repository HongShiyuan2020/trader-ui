import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiClient } from '@/lib/api-client';

export function useBackendHealthQuery() {
  return useQuery({
    queryKey: ['backend-health'],
    queryFn: ({ signal }) =>
      apiClient.get('/health', {
        signal,
        skipBaseUrl: true,
        schema: z.string(),
      }),
    refetchInterval: 30_000,
  });
}
