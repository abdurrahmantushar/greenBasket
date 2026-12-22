import type { Request, Response } from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { userService } from "./users.service.js";

export const userController = {
  getProfile: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;

    const user = await userService.getProfile(userId as string);

    return res.status(200).json(
      ApiResponse.success(200, "Profile retrieved successfully", user),
    );
  }),

  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;

    const { name, image } = req.body;

    const user = await userService.updateProfile(userId as string, {
      name,
      image,
    });

    return res.status(200).json(
      ApiResponse.success(200, "Profile updated successfully", user),
    );
  }),
};