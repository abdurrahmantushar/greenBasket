import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { storeService } from "./stores.service.js";

const getStoreId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new ApiError(400, "Invalid store ID");
  }

  return id;
};

export const storeController = {
  createStore: asyncHandler(async (req: Request, res: Response) => {
    const store = await storeService.createStore(req.body);

    return res.status(201).json(
      ApiResponse.success(201, "Store created successfully", store),
    );
  }),

  getAllStores: asyncHandler(async (_req: Request, res: Response) => {
    const stores = await storeService.getAllStores();

    return res.status(200).json(
      ApiResponse.success(200, "Stores retrieved successfully", stores),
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

  deactivateStore: asyncHandler(async (req: Request, res: Response) => {
    const store = await storeService.deactivateStore(getStoreId(req));

    return res.status(200).json(
      ApiResponse.success(200, "Store deactivated successfully", store),
    );
  }),

  assignManager: asyncHandler(async (req: Request, res: Response) => {
    const { managerId } = req.body;

    const store = await storeService.assignManager(
      getStoreId(req),
      managerId,
    );

    return res.status(200).json(
      ApiResponse.success(200, "Manager assigned successfully", store),
    );
  }),
};