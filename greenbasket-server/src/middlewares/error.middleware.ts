import type { NextFunction, Request, Response } from "express";
import multer from "multer";

import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const error =
    err instanceof ApiError
      ? err
      : err instanceof multer.MulterError &&
          err.code === "LIMIT_FILE_SIZE"
        ? new ApiError(400, "Image must be 5 MB or smaller")
        : err instanceof multer.MulterError
          ? new ApiError(400, "Invalid image upload")
          : new ApiError(500, "Internal server error");

  if (env.NODE_ENV !== "production" && !(err instanceof ApiError)) {
    console.error(err);
  }

  res
    .status(error.statusCode)
    .json(ApiResponse.error(error.statusCode, error.message));
};
