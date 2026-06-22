import { z } from "zod";
import { ROLES, USER_STATUSES } from "../../utils/constants";

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  role: z.enum(ROLES).optional(),
  status: z.enum(USER_STATUSES).optional()
});
