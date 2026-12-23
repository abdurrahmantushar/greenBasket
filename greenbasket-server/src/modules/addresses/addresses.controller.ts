
import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { addressService } from "./addresses.service.js";

const getUserId = (req: Request): string => {
  const user = req.user;

  if (!user || typeof user.id !== "string") {
    throw new ApiError(401, "Authentication required");
  }

  if (user.role !== "customer") {
    throw new ApiError(403, "Only customers can manage addresses");
  }

  return user.id;
};

const getAddressId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new ApiError(400, "Invalid address ID");
  }

  return id;
};

export const addressController = {
  createAddress: asyncHandler(async (req: Request, res: Response) => {
    const address = await addressService.createAddress(
      getUserId(req),
      req.body,
    );

    return res.status(201).json(
      ApiResponse.success(201, "Address created successfully", address),
    );
  }),

  getAllAddresses: asyncHandler(async (req: Request, res: Response) => {
    const addresses = await addressService.getAllAddresses(getUserId(req));

    return res.status(200).json(
      ApiResponse.success(200, "Addresses retrieved successfully", addresses),
    );
  }),

  getAddressById: asyncHandler(async (req: Request, res: Response) => {
    const address = await addressService.getAddressById(
      getUserId(req),
      getAddressId(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Address retrieved successfully", address),
    );
  }),

  updateAddress: asyncHandler(async (req: Request, res: Response) => {
    const address = await addressService.updateAddress(
      getUserId(req),
      getAddressId(req),
      req.body,
    );

    return res.status(200).json(
      ApiResponse.success(200, "Address updated successfully", address),
    );
  }),

  setDefaultAddress: asyncHandler(async (req: Request, res: Response) => {
    const address = await addressService.setDefaultAddress(
      getUserId(req),
      getAddressId(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Default address updated successfully", address),
    );
  }),

  deleteAddress: asyncHandler(async (req: Request, res: Response) => {
    const address = await addressService.deleteAddress(
      getUserId(req),
      getAddressId(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Address deleted successfully", address),
    );
  }),
};
