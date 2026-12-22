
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
    const authorization = req.headers.authorization;

    const bearerToken = authorization?.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : undefined;

    const token = bearerToken || req.cookies?.accessToken;

    if (!token) {
      throw new ApiError(401, "Authentication required");
    }

    let decoded: string | jwt.JwtPayload;

    try {
      decoded = jwt.verify(token, env.JWT_SECRET, {
        algorithms: ["HS256"],
      });
    } catch {
      throw new ApiError(401, "Invalid or expired token");
    }

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "string" ||
      typeof decoded.role !== "string"
    ) {
      throw new ApiError(401, "Invalid authentication token");
    }

    req.user = decoded;

    next();
  },
);
