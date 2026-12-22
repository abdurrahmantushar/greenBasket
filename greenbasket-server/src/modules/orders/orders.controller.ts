import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import type { OrderStatus } from "./order.model.js";
import { orderService } from "./orders.service.js";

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

const getOrderId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new ApiError(400, "Invalid order ID");
  }

  return id;
};

const getOrderFilters = (req: Request) => ({
  status:
    typeof req.query.status === "string"
      ? (req.query.status as OrderStatus)
      : undefined,
  page:
    typeof req.query.page === "string"
      ? Number(req.query.page)
      : undefined,
  limit:
    typeof req.query.limit === "string"
      ? Number(req.query.limit)
      : undefined,
});

export const orderController = {
  createOrder: asyncHandler(async (req: Request, res: Response) => {
    const user = getUser(req);

    if (user.role !== "customer") {
      throw new ApiError(403, "Only customers can place orders");
    }

    const orders = await orderService.createOrder(user.id, req.body);

    return res.status(201).json(
      ApiResponse.success(201, "Order placed successfully", orders),
    );
  }),

  getMyOrders: asyncHandler(async (req: Request, res: Response) => {
    const user = getUser(req);

    if (user.role !== "customer") {
      throw new ApiError(403, "Only customers can access their orders");
    }

    const result = await orderService.getMyOrders(
      user.id,
      getOrderFilters(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Your orders retrieved successfully", result),
    );
  }),

  getOrders: asyncHandler(async (req: Request, res: Response) => {
    const user = getUser(req);

    if (user.role === "customer") {
      throw new ApiError(403, "You do not have permission");
    }

    const result = await orderService.getOrders(
      user,
      getOrderFilters(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Orders retrieved successfully", result),
    );
  }),

  getOrderById: asyncHandler(async (req: Request, res: Response) => {
    const order = await orderService.getOrderById(
      getOrderId(req),
      getUser(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Order retrieved successfully", order),
    );
  }),

  cancelOrder: asyncHandler(async (req: Request, res: Response) => {
    const order = await orderService.cancelOrder(
      getOrderId(req),
      getUser(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Order cancelled successfully", order),
    );
  }),

  updateOrderStatus: asyncHandler(async (req: Request, res: Response) => {
    const { orderStatus } = req.body;

    const order = await orderService.updateOrderStatus(
      getOrderId(req),
      orderStatus,
      getUser(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Order status updated successfully", order),
    );
  }),
};