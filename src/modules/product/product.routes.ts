import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { importUpload, productImageUpload } from "../../middleware/upload.middleware";
import { validate } from "../../middleware/validate.middleware";
import { idParamsSchema, paginationQuerySchema, searchQuerySchema } from "../../utils/validators";
import {
  createProduct,
  deleteProduct,
  exportProducts,
  getProduct,
  importProducts,
  listProducts,
  searchProducts,
  updateProduct,
  uploadProductImage
} from "./product.controller";
import { productCreateSchema, productUpdateSchema } from "./product.validation";

const router = Router();

router.use(authenticate);
router.get("/", validate({ query: paginationQuerySchema }), listProducts);
router.get("/search", validate({ query: searchQuerySchema }), searchProducts);
router.post("/import", requireRoles("admin", "manager"), importUpload.single("file"), importProducts);
router.get("/export", exportProducts);
router.get("/:id", validate({ params: idParamsSchema }), getProduct);
router.post("/", requireRoles("admin", "manager"), validate({ body: productCreateSchema }), createProduct);
router.patch("/:id", requireRoles("admin", "manager"), validate({ params: idParamsSchema, body: productUpdateSchema }), updateProduct);
router.delete("/:id", requireRoles("admin", "manager"), validate({ params: idParamsSchema }), deleteProduct);
router.post(
  "/:id/upload-image",
  requireRoles("admin", "manager"),
  validate({ params: idParamsSchema }),
  productImageUpload.single("image"),
  uploadProductImage
);

export default router;
