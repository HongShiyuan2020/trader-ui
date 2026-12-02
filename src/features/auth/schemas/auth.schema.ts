import { z } from 'zod';

/**
 * Matches backend `UserLoginQuery` (`{ user, password }`)
 */
export const LoginInputSchema = z.object({
  user: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
});

export type LoginInput = z.infer<typeof LoginInputSchema>;

/**
 * Matches backend `UserLoginRes` (`{ token }`)
 */
export const LoginResponseSchema = z.object({
  token: z.string().min(1),
});

export type LoginResponse = z.infer<typeof LoginResponseSchema>;

export const JwtClaimsSchema = z.object({
  user_id: z.number().int(),
  signed_at: z.number().optional(),
  expeired_at: z.number().optional(),
});

export function parseJwtUserId(token: string): number | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='));
    const parsed = JwtClaimsSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data.user_id : null;
  } catch {
    return null;
  }
}
