import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  StrategyListResponseSchema,
  StrategySchema,
  type CreateStrategyInput,
  type StrategyListParams,
  type StrategyStatus,
} from '@/features/strategies/schemas/strategy.schema';

export const strategyKeys = {
  all: ['strategies'] as const,
  list: (params: StrategyListParams) => [...strategyKeys.all, 'list', params] as const,
};

export function useStrategiesQuery(params: StrategyListParams) {
  return useQuery({
    queryKey: strategyKeys.list(params),
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/strategies', {
        signal,
        params: {
          page: params.page,
          pageSize: params.pageSize,
          search: params.search,
          status: params.status === 'all' ? undefined : params.status,
        },
        schema: StrategyListResponseSchema,
      }),
  });
}

export function useCreateStrategyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStrategyInput) =>
      apiClient.post('/strategies', input, { schema: StrategySchema }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: strategyKeys.all });
    },
  });
}

export function useUpdateStrategyStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: StrategyStatus }) =>
      apiClient.patch(`/strategies/${id}`, { status }, { schema: StrategySchema }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: strategyKeys.all });
    },
  });
}

export function useDeleteStrategyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/strategies/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: strategyKeys.all });
    },
  });
}
