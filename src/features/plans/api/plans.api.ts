import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  PlanCreateResponseSchema,
  PlanNodePageResponseSchema,
  PlanPageResponseSchema,
  PlanSubscribeResponseSchema,
  UserPlanPageResponseSchema,
  type PlanCreatePayload,
  type PlanSubscribePayload,
} from '@/features/plans/schemas/plan.schema';
import type { PageQueryParams } from '@/types/api';

export const planKeys = {
  all: ['plans'] as const,
  page: (params: PageQueryParams) => [...planKeys.all, 'page', params] as const,
  userPlans: (uid: number, params: PageQueryParams) =>
    [...planKeys.all, 'user', uid, params] as const,
  planNodes: (pid: number, params: PageQueryParams) =>
    [...planKeys.all, 'node', pid, params] as const,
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
    mutationFn: (payload: PlanCreatePayload) =>
      apiClient.post('/plan/create', payload, {
        schema: PlanCreateResponseSchema,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: planKeys.all });
    },
  });
}

export function useSubscribePlanMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PlanSubscribePayload) =>
      apiClient.post('/plan/subscribe', payload, {
        schema: PlanSubscribeResponseSchema,
      }),
    onSuccess: (_res, variables) => {
      if (variables.uid !== null) {
        qc.invalidateQueries({ queryKey: [...planKeys.all, 'user', variables.uid] });
      } else {
        qc.invalidateQueries({ queryKey: planKeys.all });
      }
    },
  });
}

export function useUserPlansQuery(uid: number | null, params: PageQueryParams) {
  return useQuery({
    queryKey: planKeys.userPlans(uid ?? 0, params),
    enabled: uid !== null,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/plan/user/page', {
        signal,
        params: {
          uid,
          page: params.page,
          size: params.size,
        },
        schema: UserPlanPageResponseSchema,
      }),
  });
}

export function usePlanNodesQuery(pid: number | null, params: PageQueryParams) {
  return useQuery({
    queryKey: planKeys.planNodes(pid ?? 0, params),
    enabled: pid !== null,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/plan/node/page', {
        signal,
        params: {
          pid,
          page: params.page,
          size: params.size,
        },
        schema: PlanNodePageResponseSchema,
      }),
  });
}
