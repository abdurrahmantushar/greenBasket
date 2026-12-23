
import { Router } from "express";
import { z } from "zod";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { dashboardController } from "./dashboard.controller.js";

export const dashboardRoutes = Router();

const dashboardQuerySchema = z.object({
  query: z.object({
    period: z.enum(["Daily", "Weekly", "Monthly"]).optional(),
  }),
});

dashboardRoutes.use(authenticate);

dashboardRoutes.get(
  "/admin",
  authorizeRoles("admin"),
  validate(dashboardQuerySchema),
  dashboardController.getAdminDashboard,
);

dashboardRoutes.get(
  "/manager",
  authorizeRoles("manager"),
  validate(dashboardQuerySchema),
  dashboardController.getManagerDashboard,
);

dashboardRoutes.get(
  "/customer",
  authorizeRoles("customer"),
  dashboardController.getCustomerDashboard,
);
