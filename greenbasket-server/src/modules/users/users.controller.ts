
import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { userService } from "./users.service.js";

type UserRole = "admin" | "manager" | "customer";

interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

const getAuthenticatedUser = (req: Request): AuthenticatedUser => {
  const user = req.user as AuthenticatedUser | undefined;

  if (!user?.id || !user.role) {
    throw new ApiError(401, "Authentication required");
  }

  return user;
};

export const userController = {
  getProfile: asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);

    const profile = await userService.getProfile(user.id);

    return res.status(200).json(
      ApiResponse.success(200, "Profile retrieved successfully", profile),
    );
  }),

  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);

    const { name, image } = req.body;

    const profile = await userService.updateProfile(user.id, {
      name,
      image,
    });

    return res.status(200).json(
      ApiResponse.success(200, "Profile updated successfully", profile),
    );
  }),

  uploadProfileImage: asyncHandler(async (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);

  const file = req.file;

  if (!file) {
    throw new ApiError(400, "Profile image is required");
  }

  const profile = await userService.uploadProfileImage(
    user.id,
    file,
  );

  return res.status(200).json(
    ApiResponse.success(
      200,
      "Profile image uploaded successfully",
      profile,
    ),
  );
}),
  getManagers: asyncHandler(async (_req: Request, res: Response) => {
    const managers = await userService.getManagers();

    return res.status(200).json(
      ApiResponse.success(200, "Managers retrieved successfully", managers),
    );
  }),

  getAllUsers: asyncHandler(async (req: Request, res: Response) => {
    const { search, role, page, limit } = req.query;

    const result = await userService.getAllUsers({
      search: typeof search === "string" ? search : undefined,
      role:
        role === "admin" || role === "manager" || role === "customer"
          ? role
          : undefined,
      page: typeof page === "string" ? Number(page) : undefined,
      limit: typeof limit === "string" ? Number(limit) : undefined,
    });

    return res.status(200).json(
      ApiResponse.success(200, "Users retrieved successfully", result),
    );
  }),

  updateUserRole: asyncHandler(async (req: Request, res: Response) => {
    const admin = getAuthenticatedUser(req);

    const { id } = req.params;
    const { role } = req.body;

    if (
      role !== "admin" &&
      role !== "manager" &&
      role !== "customer"
    ) {
      throw new ApiError(400, "Invalid user role");
    }

    const user = await userService.updateUserRole(
      id as string,
      role as UserRole,
      admin.id,
    );

    return res.status(200).json(
      ApiResponse.success(200, "User role updated successfully", user),
    );
  }),
};
