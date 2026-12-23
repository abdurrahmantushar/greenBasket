
import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

import {
  addressIdSchema,
  createAddressSchema,
  updateAddressSchema,
} from "./address.validation.js";

import { addressController } from "./addresses.controller.js";

export const addressRoutes = Router();

addressRoutes.use(authenticate, authorizeRoles("customer"));

addressRoutes.post(
  "/",
  validate(createAddressSchema),
  addressController.createAddress,
);

addressRoutes.get("/", addressController.getAllAddresses);

addressRoutes.get(
  "/:id",
  validate(addressIdSchema),
  addressController.getAddressById,
);

addressRoutes.patch(
  "/:id",
  validate(updateAddressSchema),
  addressController.updateAddress,
);

addressRoutes.patch(
  "/:id/default",
  validate(addressIdSchema),
  addressController.setDefaultAddress,
);

addressRoutes.delete(
  "/:id",
  validate(addressIdSchema),
  addressController.deleteAddress,
);
