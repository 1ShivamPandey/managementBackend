import { z } from "zod";
import { RECORD_STATUSES } from "../../utils/constants";

export const categoryCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().default(""),
  status: z.enum(RECORD_STATUSES).optional().default("active")
});

export const categoryUpdateSchema = categoryCreateSchema.partial();
