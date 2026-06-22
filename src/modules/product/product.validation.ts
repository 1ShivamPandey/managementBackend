import { z } from "zod";
import { RECORD_STATUSES } from "../../utils/constants";
import { objectIdSchema } from "../../utils/validators";

export const productCreateSchema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  barcode: z.string().optional().default(""),
  description: z.string().optional().default(""),
  category: objectIdSchema,
  purchasePrice: z.coerce.number().min(0),
  sellingPrice: z.coerce.number().min(0),
  quantity: z.coerce.number().int().min(0).optional().default(0),
  reorderLevel: z.coerce.number().int().min(0).optional().default(0),
  supplier: objectIdSchema,
  image: z.string().optional().default(""),
  status: z.enum(RECORD_STATUSES).optional().default("active")
});

export const productUpdateSchema = productCreateSchema.partial();
