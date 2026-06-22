import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { daysQuerySchema, limitQuerySchema } from "../../utils/validators";
import {
  categoryDistribution,
  inventoryTrend,
  recentTransactions,
  stats,
  stockMovement
} from "./dashboard.controller";

const router = Router();

router.use(authenticate);
router.get("/stats", stats);
router.get("/inventory-trend", validate({ query: daysQuerySchema }), inventoryTrend);
router.get("/category-distribution", categoryDistribution);
router.get("/stock-movement", validate({ query: daysQuerySchema }), stockMovement);
router.get("/recent-transactions", validate({ query: limitQuerySchema }), recentTransactions);

export default router;
