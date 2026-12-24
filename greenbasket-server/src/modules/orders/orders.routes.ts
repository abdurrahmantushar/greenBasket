
import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { orderController } from "./orders.controller.js";
import {
  createOrderSchema,
  orderIdSchema,
  orderQuerySchema,
  updateOrderStatusSchema,
} from "./order.validation.js";

export const orderRoutes = Router();

orderRoutes.use(authenticate);

orderRoutes.post(
  "/",
  authorizeRoles("customer"),
  validate(createOrderSchema),
  orderController.createOrder,
);

orderRoutes.get(
  "/my-orders",
  authorizeRoles("customer"),
  validate(orderQuerySchema),
  orderController.getMyOrders,
);

orderRoutes.get(
  "/",
  authorizeRoles("admin", "manager"),
  validate(orderQuerySchema),
  orderController.getOrders,
);

orderRoutes.get(
  "/:id",
  validate(orderIdSchema),
  orderController.getOrderById,
);

orderRoutes.patch(
  "/:id/cancel",
  authorizeRoles("customer", "manager", "admin"),
  validate(orderIdSchema),
  orderController.cancelOrder,
);

orderRoutes.patch(
  "/:id/status",
  authorizeRoles("admin", "manager"),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus,
);
