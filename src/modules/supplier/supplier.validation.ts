import { z } from "zod";

export const supplierCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(3),
  address: z.string().min(1),
  gstNumber: z.string().optional().default("")
});

export const supplierUpdateSchema = supplierCreateSchema.partial();
