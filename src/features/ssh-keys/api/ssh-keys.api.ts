import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  SSHKeyCreateResponseSchema,
  SSHKeyPageResponseSchema,
  type CreateSSHKeyInput,
} from '@/features/ssh-keys/schemas/ssh-key.schema';
import type { PageQueryParams } from '@/types/api';

export const sshKeyKeys = {
  all: ['ssh-keys'] as const,
  page: (params: PageQueryParams) => [...sshKeyKeys.all, 'page', params] as const,
};

export function useSSHKeysQuery(params: PageQueryParams) {
  return useQuery({
    queryKey: sshKeyKeys.page(params),
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      apiClient.get('/ssh/key/page', {
        signal,
        params: {
          page: params.page,
          size: params.size,
        },
        schema: SSHKeyPageResponseSchema,
      }),
  });
}

export function useCreateSSHKeyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSSHKeyInput) =>
      apiClient.post('/ssh/key/create', input, {
        schema: SSHKeyCreateResponseSchema,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: sshKeyKeys.all });
    },
  });
}
