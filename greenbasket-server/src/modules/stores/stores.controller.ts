
import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { storeService } from "./stores.service.js";

interface AuthenticatedStoreUser {
  id: string;
  role: "admin" | "manager" | "customer";
}

const getAuthenticatedUser = (req: Request): AuthenticatedStoreUser => {
  const user = req.user as AuthenticatedStoreUser | undefined;

  if (!user?.id || !user.role) {
    throw new ApiError(401, "Authentication required");
  }

  return user;
};

const getStoreId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new ApiError(400, "Invalid store ID");
  }

  return id;
};

export const storeController = {
  createStore: asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const store = await storeService.createStore(req.body, user);

    const message =
      user.role === "manager"
        ? "Store request submitted successfully. Waiting for admin approval."
        : "Store created successfully";

    return res.status(201).json(
      ApiResponse.success(201, message, store),
    );
  }),

  getAllStores: asyncHandler(async (_req: Request, res: Response) => {
    const stores = await storeService.getAllStores();

    return res.status(200).json(
      ApiResponse.success(200, "Stores retrieved successfully", stores),
    );
  }),

  getPendingStores: asyncHandler(async (_req: Request, res: Response) => {
    const stores = await storeService.getPendingStores();

    return res.status(200).json(
      ApiResponse.success(
        200,
        "Pending store requests retrieved successfully",
        stores,
      ),
    );
  }),

  getMyStore: asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const store = await storeService.getMyStore(user.id);

    return res.status(200).json(
      ApiResponse.success(200, "Your store retrieved successfully", store),
    );
  }),

  getStoreById: asyncHandler(async (req: Request, res: Response) => {
    const store = await storeService.getStoreById(getStoreId(req));

    return res.status(200).json(
      ApiResponse.success(200, "Store retrieved successfully", store),
    );
  }),

  updateStore: asyncHandler(async (req: Request, res: Response) => {
    const store = await storeService.updateStore(
      getStoreId(req),
      req.body,
    );

    return res.status(200).json(
      ApiResponse.success(200, "Store updated successfully", store),
    );
  }),

  approveStore: asyncHandler(async (req: Request, res: Response) => {
    const store = await storeService.approveStore(getStoreId(req));

    return res.status(200).json(
      ApiResponse.success(200, "Store approved successfully", store),
    );
  }),

  rejectStore: asyncHandler(async (req: Request, res: Response) => {
    const { reason } = req.body as { reason?: string };

    const store = await storeService.rejectStore(
      getStoreId(req),
      reason || "",
    );

    return res.status(200).json(
      ApiResponse.success(200, "Store request rejected successfully", store),
    );
  }),

  deactivateStore: asyncHandler(async (req: Request, res: Response) => {
    const store = await storeService.deactivateStore(getStoreId(req));

    return res.status(200).json(
      ApiResponse.success(200, "Store suspended successfully", store),
    );
  }),

  assignManager: asyncHandler(async (req: Request, res: Response) => {
    const { managerId } = req.body as { managerId?: string };

    if (!managerId) {
      throw new ApiError(400, "Manager ID is required");
    }

    const store = await storeService.assignManager(
      getStoreId(req),
      managerId,
    );

    return res.status(200).json(
      ApiResponse.success(200, "Manager assigned successfully", store),
    );
  }),
};
