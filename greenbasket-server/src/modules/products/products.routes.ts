import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createProductSchema,
  productIdSchema,
  productQuerySchema,
  updateProductSchema,
} from "./product.validation.js";
import { productController } from "./products.controller.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { upload } from "../../middlewares/upload.middleware.js";

export const productRoutes = Router();

const adminManagerOnly = [
  authenticate,
  authorizeRoles("admin", "manager"),
];

productRoutes.get(
  "/",
  validate(productQuerySchema),
  productController.getAllProducts,
);
productRoutes.get(
  "/:id",
  validate(productIdSchema),
  productController.getProductById,
);

productRoutes.post(
  "/",
  ...adminManagerOnly,
  upload.array("images", 8),
  validate(createProductSchema),
  productController.createProduct,
);

productRoutes.patch(
  "/:id",
  ...adminManagerOnly,
  validate(updateProductSchema),
  productController.updateProduct,
);

productRoutes.patch(
  "/:id/deactivate",
  ...adminManagerOnly,
  validate(productIdSchema),
  productController.deactivateProduct,
);