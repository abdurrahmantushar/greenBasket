import { Router } from "express";
import { z } from "zod";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { transactionsController } from "./transactions.controller.js";

export const transactionsRoutes = Router();

const listSchema = z.object({
  query: z.object({
    status: z.enum(["initiated", "pending", "paid", "failed", "cancelled", "expired"]).optional(),
    tranId: z.string().trim().max(50).optional(),
    orderId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    page: z.string().regex(/^[1-9]\d*$/).transform(Number).optional(),
    limit: z.string().regex(/^[1-9]\d*$/).transform(Number).optional(),
  }),
});

const idSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i),
  }),
});

transactionsRoutes.use(authenticate);

transactionsRoutes.get(
  "/my-transactions",
  authorizeRoles("customer"),
  validate(listSchema),
  transactionsController.getMyTransactions,
);

transactionsRoutes.get(
  "/",
  authorizeRoles("admin"),
  validate(listSchema),
  transactionsController.getTransactions,
);

transactionsRoutes.get(
  "/:id",
  validate(idSchema),
  transactionsController.getTransactionById,
);
