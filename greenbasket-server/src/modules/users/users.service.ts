import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { User } from "./user.model.js";

export const userService = {
  async getProfile(userId: string) {
    if (!mongoose.isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid user ID");
    }

    const user = await User.findById(userId).select(
      "-password -__v",
    );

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
        new: true,
        runValidators: true,
      },
    ).select("-password -__v");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return user;
  },
};