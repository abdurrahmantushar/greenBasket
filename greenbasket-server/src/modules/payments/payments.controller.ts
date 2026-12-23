import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { paymentsService } from "./payments.service.js";

const getUser = (req: Request) => {
  const user = req.user;

  if (
    !user ||
    typeof user.id !== "string" ||
    !["admin", "manager", "customer"].includes(user.role as string)
  ) {
    throw new ApiError(401, "Authentication required");
  }

  return {
    id: user.id,
    role: user.role as "admin" | "manager" | "customer",
  };
};

const getPayload = (req: Request): Record<string, unknown> => {
  const body = req.body;
  if (body && typeof body === "object" && !Array.isArray(body)) {
    return body as Record<string, unknown>;
  }
  return {};
};

export const paymentsController = {
  initiatePayment: asyncHandler(async (req: Request, res: Response) => {
    const user = getUser(req);
    const orderId = req.body?.orderId;

    if (typeof orderId !== "string" || !orderId.trim()) {
      throw new ApiError(400, "Order ID is required");
    }

    const result = await paymentsService.initiatePayment(user, { orderId });

    return res.status(200).json(
      ApiResponse.success(200, "Payment initiated successfully", result),
    );
  }),

  successCallback: asyncHandler(async (req: Request, res: Response) => {
    const redirectUrl = await paymentsService.handleSuccessCallback({
      ...getPayload(req),
      ...((req.query as Record<string, unknown>) || {}),
    });
    return res.redirect(302, redirectUrl);
  }),

  failCallback: asyncHandler(async (req: Request, res: Response) => {
    const redirectUrl = await paymentsService.handleFailCallback({
      ...getPayload(req),
      ...((req.query as Record<string, unknown>) || {}),
    });
    return res.redirect(302, redirectUrl);
  }),

  cancelCallback: asyncHandler(async (req: Request, res: Response) => {
    const redirectUrl = await paymentsService.handleCancelCallback({
      ...getPayload(req),
      ...((req.query as Record<string, unknown>) || {}),
    });
    return res.redirect(302, redirectUrl);
  }),

  ipn: asyncHandler(async (req: Request, res: Response) => {
    const result = await paymentsService.handleIpn(getPayload(req));
    return res.status(200).json(
      ApiResponse.success(200, "IPN received", result),
    );
  }),

  getPaymentStatusByOrder: asyncHandler(async (req: Request, res: Response) => {
    const user = getUser(req);
    const orderId = req.params.orderId;

    if (typeof orderId !== "string") {
      throw new ApiError(400, "Invalid order ID");
    }

    const result = await paymentsService.getPaymentStatusByOrder(user, orderId);
    return res.status(200).json(
      ApiResponse.success(200, "Payment status retrieved successfully", result),
    );
  }),
};
