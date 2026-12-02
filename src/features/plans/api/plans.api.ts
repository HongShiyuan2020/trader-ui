import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  PlanCreateResponseSchema,
  PlanPageResponseSchema,
  type CreatePlanInput,
} from '@/features/plans/schemas/plan.schema';
import type { PageQueryParams } from '@/types/api';

export const planKeys = {
  all: ['plans'] as const,
  page: (params: PageQueryParams) => [...planKeys.all, 'page', params] as const,
};

export function usePlansQuery(params: PageQueryParams) {
  return useQuery({
    queryKey: planKeys.page(params),
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/plan/page', {
        signal,
        params: {
          page: params.page,
          size: params.size,
        },
        schema: PlanPageResponseSchema,
      }),
  });
}

export function useCreatePlanMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePlanInput) =>
      apiClient.post('/plan/create', input, {
        schema: PlanCreateResponseSchema,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: planKeys.all });
    },
  });
}
