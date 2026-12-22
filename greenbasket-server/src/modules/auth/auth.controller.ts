import type { Request, Response } from "express";

import { env } from "../../config/env.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { authService } from "./auth.service.js";

export const authController = {
  createAccessToken: asyncHandler(async (req: Request, res: Response) => {
    const betterAuthCookie = req.headers.cookie;

    if (!betterAuthCookie) {
      return res
        .status(401)
        .json(ApiResponse.error(401, "Authentication required"));
    }

    const result = await authService.createAccessToken(betterAuthCookie);

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
      path: "/",
    });

    return res
      .status(200)
      .json(ApiResponse.success(200, "Access token created", {
        user: result.user,
      }));
  }),

  logout: asyncHandler(async (_req: Request, res: Response) => {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res
      .status(200)
      .json(ApiResponse.success(200, "Logged out successfully"));
  }),
};