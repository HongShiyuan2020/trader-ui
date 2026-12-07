import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  ScriptMutationResponseSchema,
  ScriptPageResponseSchema,
  type CreateScriptInput,
  type ScriptUpdatePayload,
} from '@/features/scripts/schemas/script.schema';
import type { PageQueryParams } from '@/types/api';

export const scriptKeys = {
  all: ['scripts'] as const,
  page: (params: PageQueryParams) => [...scriptKeys.all, 'page', params] as const,
};

export function useScriptsQuery(params: PageQueryParams) {
  return useQuery({
    queryKey: scriptKeys.page(params),
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/script/page', {
        signal,
        params: {
          page: params.page,
          size: params.size,
        },
        schema: ScriptPageResponseSchema,
      }),
  });
}

export function useCreateScriptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateScriptInput) =>
      apiClient.post('/script/create', input, {
        schema: ScriptMutationResponseSchema,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: scriptKeys.all });
    },
  });
}

export function useUpdateScriptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ScriptUpdatePayload) =>
      apiClient.post('/script/update', payload, {
        schema: ScriptMutationResponseSchema,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: scriptKeys.all });
    },
  });
}
