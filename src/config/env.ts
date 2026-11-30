import { z } from 'zod';

const EnvSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('Trader Admin'),
  VITE_API_BASE_URL: z.string().min(1).default('/api'),
  VITE_ENABLE_MOCK: z
    .enum(['true', 'false'])
    .optional()
    .default('true')
    .transform((val) => val === 'true'),
});

const parsed = EnvSchema.safeParse(import.meta.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', z.treeifyError(parsed.error));
  throw new Error('Invalid environment configuration. Check your .env file.');
}

export const env = parsed.data;
