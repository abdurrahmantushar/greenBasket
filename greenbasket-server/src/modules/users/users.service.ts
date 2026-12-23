
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { User } from "./user.model.js";
import { Store } from "../stores/store.model.js";
import { uploadImageCloudinary } from "../../config/cloudinary.js";

type UserRole = "admin" | "manager" | "customer";

interface UserFilters {
  search?: string;
  role?: UserRole;
  page?: number;
  limit?: number;
}

export const userService = {
  async getProfile(userId: string) {
    if (!mongoose.isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid user ID");
    }

    const user = await User.findById(userId).select("-password -__v");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return user;
  },

  async updateProfile(
    userId: string,
    data: {
      name?: string;
      image?: string;
    },
  ) {
    if (!mongoose.isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid user ID");
    }

    const updateData: {
      name?: string;
      image?: string;
    } = {};

    if (data.name !== undefined) {
      updateData.name = data.name.trim();
    }

    if (data.image !== undefined) {
      updateData.image = data.image;
    }

    if (Object.keys(updateData).length === 0) {
      throw new ApiError(400, "No profile information provided");
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).select("-password -__v");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return user;
  },

  async getManagers() {
    const managers = await User.find({ role: "manager" })
      .select("-password -__v")
      .sort({ name: 1 })
      .lean();

    if (managers.length === 0) return [];

    const managerIds = managers.map((manager) => manager._id);

    const stores = await Store.find({
      managerId: { $in: managerIds },
    })
      .select("name slug logo address phone approvalStatus isActive managerId")
      .sort({ createdAt: -1 })
      .lean();

    const storeMap = new Map<string, (typeof stores)[number]>();

    for (const store of stores) {
      const managerId = store.managerId?.toString();

      if (managerId && !storeMap.has(managerId)) {
        storeMap.set(managerId, store);
      }
    }

    return managers.map((manager) => ({
      ...manager,
      assignedStore: storeMap.get(manager._id.toString()) || null,
    }));
  },

  async getAllUsers(filters: UserFilters = {}) {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(100, Math.max(1, filters.limit || 10));
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = {};

    if (filters.role) {
      query.role = filters.role;
    }

    if (filters.search?.trim()) {
      const search = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select("-password -__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(query),
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async updateUserRole(
    userId: string,
    role: UserRole,
    adminId: string,
  ) {
    if (
      !mongoose.isValidObjectId(userId) ||
      !mongoose.isValidObjectId(adminId)
    ) {
      throw new ApiError(400, "Invalid user ID");
    }

    if (!["admin", "manager", "customer"].includes(role)) {
      throw new ApiError(400, "Invalid user role");
    }

    if (userId === adminId) {
      throw new ApiError(400, "You cannot change your own role");
    }
    const existingUser = await User.findById(userId).select("_id name email role");

    console.log({
      requestedId: userId,
      collection: User.collection.name,
      database: User.db.name,
      existingUser,
    });
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { role } },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("-password -__v");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return user;
  },

  async uploadProfileImage(
  userId: string,
  file: Express.Multer.File,
) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  if (!file) {
    throw new ApiError(400, "Profile image is required");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const uploadedImage = await uploadImageCloudinary(
    file,
    "GreenBasket/profiles",
  );

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $set: { image: uploadedImage.secure_url } },
    { returnDocument: "after", runValidators: true },
  ).select("-password -__v");

  if (!updatedUser) {
    throw new ApiError(404, "User not found");
  }

  return updatedUser;
},
};
