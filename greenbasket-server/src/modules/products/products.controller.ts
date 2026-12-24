
import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { productService } from "./products.service.js";

type ProductSort =
  | "newest"
  | "oldest"
  | "priceLow"
  | "priceHigh"
  | "name";

const getProductId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new ApiError(400, "Invalid product ID");
  }

  return id;
};

const getProductUser = (req: Request) => {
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

export const productController = {
  createProduct: asyncHandler(async (req: Request, res: Response) => {
    const files = (req.files as Express.Multer.File[]) || [];

    const product = await productService.createProduct(
      req.body,
      getProductUser(req),
      files,
    );

    return res.status(201).json(
      ApiResponse.success(201, "Product created successfully", product),
    );
  }),

  getAllProducts: asyncHandler(async (req: Request, res: Response) => {
    const sortValue = req.query.sort;

    const sort: ProductSort | undefined =
      sortValue === "newest" ||
        sortValue === "oldest" ||
        sortValue === "priceLow" ||
        sortValue === "priceHigh" ||
        sortValue === "name"
        ? sortValue
        : undefined;

    const filters = {
      search:
        typeof req.query.search === "string"
          ? req.query.search
          : undefined,
      categoryId:
        typeof req.query.categoryId === "string"
          ? req.query.categoryId
          : undefined,

      storeId:
        typeof req.query.storeId === "string"
          ? req.query.storeId
          : undefined,

      minPrice:
        typeof req.query.minPrice === "string"
          ? Number(req.query.minPrice)
          : undefined,

      maxPrice:
        typeof req.query.maxPrice === "string"
          ? Number(req.query.maxPrice)
          : undefined,

      page:
        typeof req.query.page === "string"
          ? Number(req.query.page)
          : undefined,

      limit:
        typeof req.query.limit === "string"
          ? Number(req.query.limit)
          : undefined,

      sort,

      isFeatured:
        req.query.isFeatured === "true"
          ? true
          : req.query.isFeatured === "false"
            ? false
            : undefined,
      discountOnly: req.query.discountOnly === "true",
      inStock:
        req.query.inStock === "true"
          ? true
          : req.query.inStock === "false"
            ? false
            : undefined,
    };

    const result = await productService.getAllProducts(filters);

    return res.status(200).json(
      ApiResponse.success(200, "Products retrieved successfully", result),
    );
  }),

  getProductById: asyncHandler(async (req: Request, res: Response) => {
    const product = await productService.getProductById(getProductId(req));

    return res.status(200).json(
      ApiResponse.success(200, "Product retrieved successfully", product),
    );
  }),

  updateProduct: asyncHandler(async (req: Request, res: Response) => {
    const product = await productService.updateProduct(
      getProductId(req),
      req.body,
      getProductUser(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Product updated successfully", product),
    );
  }),

  deactivateProduct: asyncHandler(async (req: Request, res: Response) => {
    const product = await productService.deactivateProduct(
      getProductId(req),
      getProductUser(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Product deactivated successfully", product),
    );
  }),
};
