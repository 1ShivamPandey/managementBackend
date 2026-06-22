import { z } from "zod";
import { TRANSACTION_TYPES } from "../../utils/constants";
import { objectIdSchema } from "../../utils/validators";

export const transactionCreateSchema = z.object({
  product: objectIdSchema,
  quantity: z.coerce.number().int(),
  transactionType: z.enum(TRANSACTION_TYPES),
  remarks: z.string().optional().default("")
});
