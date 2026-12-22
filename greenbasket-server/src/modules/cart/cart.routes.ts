import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { cartController } from "./cart.controller.js";
import {
  addToCartSchema,
  removeCartItemSchema,
  updateCartItemSchema,
} from "./cart.validation.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";

export const cartRoutes = Router();

cartRoutes.use(authenticate, authorizeRoles("customer"));

cartRoutes.get("/", cartController.getCart);

cartRoutes.post(
  "/items",
  validate(addToCartSchema),
  cartController.addToCart,
);

cartRoutes.patch(
  "/items/:productId",
  validate(updateCartItemSchema),
  cartController.updateCartItem,
);

cartRoutes.delete(
  "/items/:productId",
  validate(removeCartItemSchema),
  cartController.removeCartItem,
);

cartRoutes.delete("/", cartController.clearCart);