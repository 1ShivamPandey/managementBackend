import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { idParamsSchema, paginationQuerySchema, searchQuerySchema } from "../../utils/validators";
import {
  createSupplier,
  deleteSupplier,
  getSupplier,
  listSuppliers,
  searchSuppliers,
  updateSupplier
} from "./supplier.controller";
import { supplierCreateSchema, supplierUpdateSchema } from "./supplier.validation";

const router = Router();

router.use(authenticate);
router.get("/", validate({ query: paginationQuerySchema }), listSuppliers);
router.get("/search", validate({ query: searchQuerySchema }), searchSuppliers);
router.get("/:id", validate({ params: idParamsSchema }), getSupplier);
router.post("/", requireRoles("admin", "manager"), validate({ body: supplierCreateSchema }), createSupplier);
router.patch("/:id", requireRoles("admin", "manager"), validate({ params: idParamsSchema, body: supplierUpdateSchema }), updateSupplier);
router.delete("/:id", requireRoles("admin", "manager"), validate({ params: idParamsSchema }), deleteSupplier);

export default router;
