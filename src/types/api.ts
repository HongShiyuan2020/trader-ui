import { z } from 'zod';

/**
 * Matches backend `crate::model::dto::page::Page<T>`
 */
export function createPageSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    data: z.array(itemSchema),
    total: z.number().int().min(0),
    page: z.number().int().min(1),
    page_size: z.number().int().min(1),
  });
}

export interface PageMeta {
  total: number;
  page: number;
  page_size: number;
}

export interface PageQueryParams {
  page: number;
  size: number;
}
