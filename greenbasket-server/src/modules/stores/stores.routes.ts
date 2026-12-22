import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { storeController } from "./stores.controller.js";
import {
  assignManagerSchema,
  createStoreSchema,
  updateStoreSchema,
} from "./store.validation.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";

export const storeRoutes = Router();

const adminOnly = [authenticate, authorizeRoles("admin")];

storeRoutes.get("/", storeController.getAllStores);

storeRoutes.get("/:id", storeController.getStoreById);

storeRoutes.post(
  "/",
  ...adminOnly,
  validate(createStoreSchema),
  storeController.createStore,
);

storeRoutes.patch(
  "/:id",
  ...adminOnly,
  validate(updateStoreSchema),
  storeController.updateStore,
);

storeRoutes.patch(
  "/:id/deactivate",
  ...adminOnly,
  storeController.deactivateStore,
);

storeRoutes.patch(
  "/:id/manager",
  ...adminOnly,
  validate(assignManagerSchema),
  storeController.assignManager,
);