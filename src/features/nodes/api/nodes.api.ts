import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  NodeCreateResponseSchema,
  NodePageResponseSchema,
  type CreateNodeInput,
} from '@/features/nodes/schemas/node.schema';
import type { PageQueryParams } from '@/types/api';

export const nodeKeys = {
  all: ['nodes'] as const,
  page: (params: PageQueryParams) => [...nodeKeys.all, 'page', params] as const,
};

export function useNodesQuery(params: PageQueryParams) {
  return useQuery({
    queryKey: nodeKeys.page(params),
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/node/page', {
        signal,
        params: {
          page: params.page,
          size: params.size,
        },
        schema: NodePageResponseSchema,
      }),
  });
}

export function useCreateNodeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateNodeInput) =>
      apiClient.post('/node/create', input, {
        schema: NodeCreateResponseSchema,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: nodeKeys.all });
    },
  });
}
