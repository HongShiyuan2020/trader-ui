import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  LoginResponseSchema,
  type LoginInput,
  type LoginResponse,
} from '@/features/auth/schemas/auth.schema';

export function loginWithPassword(input: LoginInput): Promise<LoginResponse> {
  return apiClient.post('/auth/login', input, {
    schema: LoginResponseSchema,
  });
}

export function useLoginMutation() {
  return useMutation({
    mutationFn: loginWithPassword,
  });
}
