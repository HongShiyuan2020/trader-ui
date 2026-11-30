import { z } from 'zod';

export const PaginationMetaSchema = z.object({
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  total: z.number().int().min(0),
  totalPages: z.number().int().min(0),
});

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;

export function createPaginatedSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    meta: PaginationMetaSchema,
  });
}

export function createApiEnvelopeSchema<T extends z.ZodType>(dataSchema: T) {
  return z.object({
    code: z.number().int(),
    message: z.string(),
    data: dataSchema,
  });
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
}
