import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { TransactionModel } from "./transaction.model.js";

type AuthUser = {
  id: string;
  role: "admin" | "manager" | "customer";
};

export type TransactionFilters = {
  page?: number;
  limit?: number;
  status?: string;
  tranId?: string;
  orderId?: string;
  from?: string;
  to?: string;
};

const parseDate = (value?: string): Date | undefined => {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date;
};

export const transactionsService = {
  async getMyTransactions(userId: string, filters: TransactionFilters = {}) {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, Math.max(1, filters.limit || 10));

    const query: Record<string, unknown> = { userId };

    if (filters.status) query.status = filters.status;
    if (filters.tranId) query.tranId = { $regex: filters.tranId, $options: "i" };
    if (filters.orderId && mongoose.isValidObjectId(filters.orderId)) {
      query.orderId = new mongoose.Types.ObjectId(filters.orderId);
    }

    const from = parseDate(filters.from);
    const to = parseDate(filters.to);
    if (from || to) {
      query.createdAt = {
        ...(from ? { $gte: from } : {}),
        ...(to ? { $lte: to } : {}),
      };
    }

    const [transactions, total] = await Promise.all([
      TransactionModel.find(query)
        .populate("orderId", "orderNumber totalAmount paymentStatus orderStatus createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      TransactionModel.countDocuments(query),
    ]);

    return {
      transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getTransactions(user: AuthUser, filters: TransactionFilters = {}) {
    if (user.role !== "admin") {
      throw new ApiError(403, "You do not have permission to view all transactions");
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, Math.max(1, filters.limit || 10));

    const query: Record<string, unknown> = {};

    if (filters.status) query.status = filters.status;
    if (filters.tranId) query.tranId = { $regex: filters.tranId, $options: "i" };
    if (filters.orderId && mongoose.isValidObjectId(filters.orderId)) {
      query.orderId = new mongoose.Types.ObjectId(filters.orderId);
    }

    const from = parseDate(filters.from);
    const to = parseDate(filters.to);
    if (from || to) {
      query.createdAt = {
        ...(from ? { $gte: from } : {}),
        ...(to ? { $lte: to } : {}),
      };
    }

    const [transactions, total] = await Promise.all([
      TransactionModel.find(query)
        .populate("orderId", "orderNumber totalAmount paymentStatus orderStatus createdAt userId")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      TransactionModel.countDocuments(query),
    ]);

    return {
      transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getTransactionById(id: string, user: AuthUser) {
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, "Invalid transaction ID");
    }

    const transaction = await TransactionModel.findById(id).populate(
      "orderId",
      "orderNumber totalAmount paymentStatus orderStatus createdAt userId",
    );

    if (!transaction) {
      throw new ApiError(404, "Transaction not found");
    }

    if (user.role !== "admin" && String(transaction.userId) !== String(user.id)) {
      throw new ApiError(403, "You do not have permission to access this transaction");
    }

    return transaction;
  },
};
