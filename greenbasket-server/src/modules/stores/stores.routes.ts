
import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { storeController } from "./stores.controller.js";
import {
  assignManagerSchema,
  createStoreSchema,
  rejectStoreSchema,
  updateStoreSchema,
} from "./store.validation.js";

export const storeRoutes = Router();

const adminOnly = [authenticate, authorizeRoles("admin")];
const managerOnly = [authenticate, authorizeRoles("manager")];
const adminManagerOnly = [
  authenticate,
  authorizeRoles("admin", "manager"),
];

storeRoutes.get(
  "/pending",
  ...adminOnly,
  storeController.getPendingStores,
);

storeRoutes.get(
  "/my-store",
  ...managerOnly,
  storeController.getMyStore,
);

storeRoutes.get(
  "/",
  ...adminOnly,
  storeController.getAllStores,
);

storeRoutes.get(
  "/:id",
  ...adminOnly,
  storeController.getStoreById,
);

storeRoutes.post(
  "/",
  ...adminManagerOnly,
  validate(createStoreSchema),
  storeController.createStore,
);

storeRoutes.patch(
  "/:id/approve",
  ...adminOnly,
  storeController.approveStore,
);

storeRoutes.patch(
  "/:id/reject",
  ...adminOnly,
  validate(rejectStoreSchema),
  storeController.rejectStore,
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
