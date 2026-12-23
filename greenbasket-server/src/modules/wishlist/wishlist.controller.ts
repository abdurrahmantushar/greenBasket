
import type { Request, Response } from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { wishlistService } from "./wishlist.service.js";

const getUser = (req: Request) => {
  if (!req.user) {
    throw new Error("Authenticated user not found");
  }

  return {
    id: req.user.id,
    role: req.user.role,
  };
};

const getProductId = (req: Request): string => {
  const productId = req.params.productId;

  if (typeof productId !== "string") {
    throw new Error("Invalid product ID");
  }

  return productId;
};

export const wishlistController = {
  getWishlist: asyncHandler(async (req: Request, res: Response) => {
    const wishlist = await wishlistService.getWishlist(getUser(req));

    res.status(200).json(
    ApiResponse.success(200, "Wishlist fetched successfully", wishlist),
    );
  }),

  addToWishlist: asyncHandler(async (req: Request, res: Response) => {
    const wishlist = await wishlistService.addToWishlist(
      getProductId(req),
      getUser(req),
    );

    res.status(200).json(
    ApiResponse.success(200, "Product added to wishlist successfully", wishlist),
    );
  }),

  removeFromWishlist: asyncHandler(async (req: Request, res: Response) => {
    const wishlist = await wishlistService.removeFromWishlist(
      getProductId(req),
      getUser(req),
    );

    res.status(200).json(
    ApiResponse.success(200, "Product removed from wishlist successfully", wishlist),
    );
  }),
};
