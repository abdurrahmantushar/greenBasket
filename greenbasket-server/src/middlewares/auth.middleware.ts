import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

declare module "express-serve-static-core" {
  interface Request {
    user?: jwt.JwtPayload;
  }
}

export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const headerToken = req.headers.authorization?.replace("Bearer ", "");
    const token = req.cookies?.accessToken ?? headerToken;

    if (!token) {
      throw new ApiError(401, "Authentication required");
    }

    try {
      req.user = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    } catch {
      throw new ApiError(401, "Invalid or expired token");
    }

    next();
  },
);
