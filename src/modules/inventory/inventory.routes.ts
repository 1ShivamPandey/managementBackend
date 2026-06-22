import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { idParamsSchema, paginationQuerySchema } from "../../utils/validators";
import {
  createTransaction,
  getAuditLog,
  getTransaction,
  listAuditLogs,
  listTransactions,
  lowStock
} from "./inventory.controller";
import { transactionCreateSchema } from "./inventory.validation";

const router = Router();

router.use(authenticate);
router.get("/transactions", validate({ query: paginationQuerySchema }), listTransactions);
router.get("/transactions/:id", validate({ params: idParamsSchema }), getTransaction);
router.post(
  "/transactions",
  requireRoles("admin", "manager", "staff"),
  validate({ body: transactionCreateSchema }),
  createTransaction
);
router.get("/audit-logs", validate({ query: paginationQuerySchema.partial() }), listAuditLogs);
router.get("/audit-logs/:id", validate({ params: idParamsSchema }), getAuditLog);
router.get("/low-stock", lowStock);

export default router;
