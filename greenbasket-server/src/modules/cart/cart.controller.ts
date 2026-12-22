import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { cartService } from "./cart.service.js";

const getUserId = (req: Request): string => {
  const userId = req.user?.id;

  if (typeof userId !== "string" || !userId) {
    throw new ApiError(401, "Authentication required");
  }

  return userId;
};

const getProductId = (req: Request): string => {
  const productId = req.params.productId;

  if (typeof productId !== "string") {
    throw new ApiError(400, "Invalid product ID");
  }

  return productId;
};

export const cartController = {
  getCart: asyncHandler(async (req: Request, res: Response) => {
    const cart = await cartService.getCart(getUserId(req));

    return res.status(200).json(
      ApiResponse.success(200, "Cart retrieved successfully", cart),
    );
  }),

  addToCart: asyncHandler(async (req: Request, res: Response) => {
    const { productId, quantity } = req.body;

    const cart = await cartService.addToCart(
      getUserId(req),
      productId,
      quantity,
    );

    return res.status(200).json(
      ApiResponse.success(200, "Product added to cart successfully", cart),
    );
  }),

  updateCartItem: asyncHandler(async (req: Request, res: Response) => {
    const { quantity } = req.body;

    const cart = await cartService.updateCartItem(
      getUserId(req),
      getProductId(req),
      quantity,
    );

    return res.status(200).json(
      ApiResponse.success(200, "Cart quantity updated successfully", cart),
    );
  }),

  removeCartItem: asyncHandler(async (req: Request, res: Response) => {
    const cart = await cartService.removeCartItem(
      getUserId(req),
      getProductId(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Product removed from cart successfully", cart),
    );
  }),

  clearCart: asyncHandler(async (req: Request, res: Response) => {
    const cart = await cartService.clearCart(getUserId(req));

    return res.status(200).json(
      ApiResponse.success(200, "Cart cleared successfully", cart),
    );
  }),
};