import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  WorkspaceSettingsSchema,
  type WorkspaceSettings,
} from '@/features/settings/schemas/settings.schema';

export const settingsKeys = {
  all: ['settings'] as const,
};

export function useSettingsQuery() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: ({ signal }) =>
      apiClient.get('/settings', {
        signal,
        schema: WorkspaceSettingsSchema,
      }),
  });
}

export function useUpdateSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: WorkspaceSettings) =>
      apiClient.put('/settings', input, { schema: WorkspaceSettingsSchema }),
    onSuccess: (updated) => {
      qc.setQueryData(settingsKeys.all, updated);
    },
  });
}
