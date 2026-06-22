import { z } from "zod";

export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const idParamsSchema = z.object({
  id: objectIdSchema
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(1000).optional().default(10),
  search: z.string().trim().optional().default(""),
  status: z.string().trim().optional()
});

export const searchQuerySchema = z.object({
  q: z.string().trim().optional().default(""),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10)
});

export const daysQuerySchema = z.object({
  days: z.coerce.number().int().positive().max(365).optional().default(30)
});

export const limitQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional().default(5)
});
