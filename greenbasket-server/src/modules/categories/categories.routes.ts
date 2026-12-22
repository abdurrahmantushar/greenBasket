import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";

import { validate } from "../../middlewares/validate.middleware.js";
import {
  categoryIdSchema,
  categoryQuerySchema,
  createCategorySchema,
  updateCategorySchema,
} from "./category.validation.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { categoryController } from "./categories.controller.js";

export const categoryRoutes = Router();

const adminOnly = [
  authenticate,
authorizeRoles("admin"),
];

categoryRoutes.get(
  "/",
  validate(categoryQuerySchema),
  categoryController.getAllCategories,
);

categoryRoutes.get(
  "/:id",
  validate(categoryIdSchema),
  categoryController.getCategoryById,
);

categoryRoutes.post(
  "/",
  ...adminOnly,
  validate(createCategorySchema),
  categoryController.createCategory,
);

categoryRoutes.patch(
  "/:id",
  ...adminOnly,
  validate(updateCategorySchema),
  categoryController.updateCategory,
);

categoryRoutes.patch(
  "/:id/deactivate",
  ...adminOnly,
  validate(categoryIdSchema),
  categoryController.deactivateCategory,
);