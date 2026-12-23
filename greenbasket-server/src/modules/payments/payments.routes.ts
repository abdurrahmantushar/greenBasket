import { Router } from "express";
import { z } from "zod";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { paymentsController } from "./payments.controller.js";

export const paymentsRoutes = Router();

const initiatePaymentSchema = z.object({
  body: z.object({
    orderId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid order ID"),
  }),
});

const orderStatusSchema = z.object({
  params: z.object({
    orderId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid order ID"),
  }),
});

paymentsRoutes.post(
  "/initiate",
  authenticate,
  validate(initiatePaymentSchema),
  paymentsController.initiatePayment,
);

paymentsRoutes.post("/callback/success", paymentsController.successCallback);
paymentsRoutes.get("/callback/success", paymentsController.successCallback);
paymentsRoutes.post("/callback/fail", paymentsController.failCallback);
paymentsRoutes.get("/callback/fail", paymentsController.failCallback);
paymentsRoutes.post("/callback/cancel", paymentsController.cancelCallback);
paymentsRoutes.get("/callback/cancel", paymentsController.cancelCallback);

paymentsRoutes.post("/ipn", paymentsController.ipn);

paymentsRoutes.get(
  "/status/:orderId",
  authenticate,
  validate(orderStatusSchema),
  paymentsController.getPaymentStatusByOrder,
);
