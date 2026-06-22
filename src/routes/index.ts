import { Router } from "express";
import { ApiResponse } from "../utils/ApiResponse";
import authRoutes from "../modules/auth/auth.routes";
import categoryRoutes from "../modules/category/category.routes";
import supplierRoutes from "../modules/supplier/supplier.routes";
import productRoutes from "../modules/product/product.routes";
import inventoryRoutes from "../modules/inventory/inventory.routes";
import dashboardRoutes from "../modules/dashboard/dashboard.routes";
import userRoutes from "../modules/user/user.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json(new ApiResponse(200, "API healthy", { service: "manageinventory-backend" }));
});

router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/suppliers", supplierRoutes);
router.use("/products", productRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/users", userRoutes);

export default router;
