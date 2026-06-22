import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  me,
  refresh,
  register,
  resetPassword,
  verifyEmail
} from "./auth.controller";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  tokenParamsSchema
} from "./auth.validation";

const router = Router();

router.post("/register", validate({ body: registerSchema }), register);
router.post("/login", validate({ body: loginSchema }), login);
router.post("/logout", authenticate, logout);
router.post("/refresh", validate({ body: refreshSchema.partial() }), refresh);
router.get("/me", authenticate, me);
router.post("/change-password", authenticate, validate({ body: changePasswordSchema }), changePassword);
router.post("/forgot-password", validate({ body: forgotPasswordSchema }), forgotPassword);
router.post("/reset-password/:token", validate({ params: tokenParamsSchema, body: resetPasswordSchema }), resetPassword);
router.post("/verify-email/:token", validate({ params: tokenParamsSchema }), verifyEmail);

export default router;
