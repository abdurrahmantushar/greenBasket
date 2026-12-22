import type { NextFunction, Request, Response } from "express";

import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authorizeRoles = (...roles: string[]) =>
  asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    if (!roles.includes(req.user.role as string)) {
      throw new ApiError(403, "You do not have permission to access this resource");
    }

    next();
  });

export const isAdmin = authorizeRoles("admin");
export const isManager = authorizeRoles("manager");
export const isCustomer = authorizeRoles("customer");
