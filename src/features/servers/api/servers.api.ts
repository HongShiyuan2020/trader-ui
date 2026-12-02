import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  ServerCreateResponseSchema,
  ServerHealthResponseSchema,
  ServerPageResponseSchema,
  type ServerCreatePayload,
} from '@/features/servers/schemas/server.schema';
import type { PageQueryParams } from '@/types/api';

export const serverKeys = {
  all: ['servers'] as const,
  page: (params: PageQueryParams) => [...serverKeys.all, 'page', params] as const,
};

export function useServersQuery(params: PageQueryParams) {
  return useQuery({
    queryKey: serverKeys.page(params),
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/server/page', {
        signal,
        params: {
          page: params.page,
          size: params.size,
        },
        schema: ServerPageResponseSchema,
      }),
  });
}

export function useCreateServerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ServerCreatePayload) =>
      apiClient.post('/server/create', payload, {
        schema: ServerCreateResponseSchema,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: serverKeys.all });
    },
  });
}

export function useCheckServerHealthMutation() {
  return useMutation({
    mutationFn: (serverId: number) =>
      apiClient.get(`/server/health/${serverId}`, {
        schema: ServerHealthResponseSchema,
      }),
  });
}
