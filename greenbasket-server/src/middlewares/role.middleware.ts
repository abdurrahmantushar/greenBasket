import type { NextFunction, Request, Response } from "express";

import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authorizeRoles = (...roles: string[]) =>
  asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    const role = req.user?.role;

    if (typeof role !== "string" || !roles.includes(role)) {
      throw new ApiError(403, "Forbidden");
    }

    next();
  });
