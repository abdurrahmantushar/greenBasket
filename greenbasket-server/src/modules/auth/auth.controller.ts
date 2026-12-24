import type { Request, Response } from "express";

import { uploadImageCloudinary } from "../../config/cloudinary.js";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { authService } from "./auth.service.js";

const allowedProfileImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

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

  uploadProfileImage: asyncHandler(async (req: Request, res: Response) => {
    const file = req.file;

    if (!file) {
      throw new ApiError(400, "Profile image is required");
    }

    if (!allowedProfileImageTypes.includes(file.mimetype)) {
      throw new ApiError(
        400,
        "Only JPG, JPEG, PNG or WEBP images are allowed",
      );
    }

    const uploaded = await uploadImageCloudinary(
      file,
      "GreenBasket/profiles",
    );

    return res.status(200).json(
      ApiResponse.success(200, "Profile image uploaded successfully", {
        imageUrl: uploaded.secure_url,
      }),
    );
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