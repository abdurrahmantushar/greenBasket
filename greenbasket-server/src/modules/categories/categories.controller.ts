import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { categoryService } from "./categories.service.js";

const getCategoryId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new ApiError(400, "Invalid category ID");
  }

  return id;
};

export const categoryController = {
  createCategory: asyncHandler(async (req: Request, res: Response) => {
    const category = await categoryService.createCategory(req.body);

    return res.status(201).json(
      ApiResponse.success(201, "Category created successfully", category),
    );
  }),

  getAllCategories: asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      search:
        typeof req.query.search === "string"
          ? req.query.search
          : undefined,
    };

    const categories = await categoryService.getAllCategories(filters);

    return res.status(200).json(
      ApiResponse.success(200, "Categories retrieved successfully", categories),
    );
  }),

  getCategoryById: asyncHandler(async (req: Request, res: Response) => {
    const category = await categoryService.getCategoryById(
      getCategoryId(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Category retrieved successfully", category),
    );
  }),

  updateCategory: asyncHandler(async (req: Request, res: Response) => {
    const category = await categoryService.updateCategory(
      getCategoryId(req),
      req.body,
    );

    return res.status(200).json(
      ApiResponse.success(200, "Category updated successfully", category),
    );
  }),

  deactivateCategory: asyncHandler(async (req: Request, res: Response) => {
    const category = await categoryService.deactivateCategory(
      getCategoryId(req),
    );

    return res.status(200).json(
      ApiResponse.success(200, "Category deactivated successfully", category),
    );
  }),
};