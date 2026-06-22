import { z } from "zod";
import { ROLES } from "../../utils/constants";
import { objectIdSchema } from "../../utils/validators";

const passwordSchema = z.string().min(8, "Password must be at least 8 characters");

export const registerSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  password: passwordSchema,
  role: z.enum(ROLES).optional().default("staff")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const refreshSchema = z.object({
  refreshToken: z.string().optional()
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema
});

export const forgotPasswordSchema = z.object({
  email: z.string().email()
});

export const resetPasswordSchema = z.object({
  password: passwordSchema
});

export const tokenParamsSchema = z.object({
  token: z.string().min(1)
});

export const userIdParamsSchema = z.object({
  id: objectIdSchema
});
