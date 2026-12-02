import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  UserCreateResponseSchema,
  UserPageResponseSchema,
  type CreateUserInput,
} from '@/features/users/schemas/user.schema';
import type { PageQueryParams } from '@/types/api';

export const userKeys = {
  all: ['users'] as const,
  page: (params: PageQueryParams) => [...userKeys.all, 'page', params] as const,
};

export function useUsersQuery(params: PageQueryParams) {
  return useQuery({
    queryKey: userKeys.page(params),
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/user/page', {
        signal,
        params: {
          page: params.page,
          size: params.size,
        },
        schema: UserPageResponseSchema,
      }),
  });
}

export function useCreateUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) =>
      apiClient.post('/user/create', input, {
        schema: UserCreateResponseSchema,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}
