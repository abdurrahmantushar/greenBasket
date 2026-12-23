import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { transactionsService } from "./transactions.service.js";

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

const getFilters = (req: Request) => {
  const q = req.query;
  const get = (key: string) => (typeof q[key] === "string" ? (q[key] as string) : undefined);

  return {
    status: get("status"),
    tranId: get("tranId"),
    orderId: get("orderId"),
    from: get("from"),
    to: get("to"),
    page: get("page") ? Number(get("page")) : undefined,
    limit: get("limit") ? Number(get("limit")) : undefined,
  };
};

export const transactionsController = {
  getMyTransactions: asyncHandler(async (req: Request, res: Response) => {
    const user = getUser(req);
    const result = await transactionsService.getMyTransactions(user.id, getFilters(req));

    return res.status(200).json(
      ApiResponse.success(200, "Transactions retrieved successfully", result),
    );
  }),

  getTransactions: asyncHandler(async (req: Request, res: Response) => {
    const user = getUser(req);
    const result = await transactionsService.getTransactions(user, getFilters(req));

    return res.status(200).json(
      ApiResponse.success(200, "Transactions retrieved successfully", result),
    );
  }),

  getTransactionById: asyncHandler(async (req: Request, res: Response) => {
    const user = getUser(req);
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new ApiError(400, "Invalid transaction ID");
    }

    const transaction = await transactionsService.getTransactionById(id, user);

    return res.status(200).json(
      ApiResponse.success(200, "Transaction retrieved successfully", transaction),
    );
  }),
};
