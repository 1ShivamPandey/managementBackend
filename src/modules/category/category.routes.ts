import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { idParamsSchema, paginationQuerySchema, searchQuerySchema } from "../../utils/validators";
import {
  createCategory,
  deleteCategory,
  getCategory,
  listCategories,
  searchCategories,
  updateCategory
} from "./category.controller";
import { categoryCreateSchema, categoryUpdateSchema } from "./category.validation";

const router = Router();

router.use(authenticate);
router.get("/", validate({ query: paginationQuerySchema }), listCategories);
router.get("/search", validate({ query: searchQuerySchema }), searchCategories);
router.get("/:id", validate({ params: idParamsSchema }), getCategory);
router.post("/", requireRoles("admin", "manager"), validate({ body: categoryCreateSchema }), createCategory);
router.patch("/:id", requireRoles("admin", "manager"), validate({ params: idParamsSchema, body: categoryUpdateSchema }), updateCategory);
router.delete("/:id", requireRoles("admin", "manager"), validate({ params: idParamsSchema }), deleteCategory);

export default router;
