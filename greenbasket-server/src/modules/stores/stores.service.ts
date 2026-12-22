import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { User } from "../users/user.model.js";
import { Store } from "./store.model.js";

export const storeService = {
  async createStore(data: {
    name: string;
    slug: string;
    description?: string;
    logo?: string;
    address: string;
    phone: string;
    email?: string;
  }) {
    const existingStore = await Store.findOne({ slug: data.slug });

    if (existingStore) {
      throw new ApiError(409, "A store with this slug already exists");
    }

    return Store.create(data);
  },

  async getAllStores() {
    return Store.find()
      .populate("managerId", "name email image role")
      .sort({ createdAt: -1 });
  },

  async getStoreById(storeId: string) {
    if (!mongoose.isValidObjectId(storeId)) {
      throw new ApiError(400, "Invalid store ID");
    }

    const store = await Store.findById(storeId).populate(
      "managerId",
      "name email image role",
    );

    if (!store) {
      throw new ApiError(404, "Store not found");
    }

    return store;
  },

  async updateStore(
    storeId: string,
    data: Record<string, unknown>,
  ) {
    if (!mongoose.isValidObjectId(storeId)) {
      throw new ApiError(400, "Invalid store ID");
    }

    const store = await Store.findById(storeId);

    if (!store) {
      throw new ApiError(404, "Store not found");
    }

    if (typeof data.slug === "string" && data.slug !== store.slug) {
      const existingStore = await Store.findOne({
        slug: data.slug,
        _id: { $ne: storeId },
      });

      if (existingStore) {
        throw new ApiError(409, "A store with this slug already exists");
      }
    }

    return Store.findByIdAndUpdate(
      storeId,
      { $set: data },
      { new: true, runValidators: true },
    ).populate("managerId", "name email image role");
  },

  async deactivateStore(storeId: string) {
    if (!mongoose.isValidObjectId(storeId)) {
      throw new ApiError(400, "Invalid store ID");
    }

    const store = await Store.findByIdAndUpdate(
      storeId,
      { $set: { isActive: false } },
      { new: true },
    );

    if (!store) {
      throw new ApiError(404, "Store not found");
    }

    return store;
  },

  async assignManager(storeId: string, managerId: string) {
    if (
      !mongoose.isValidObjectId(storeId) ||
      !mongoose.isValidObjectId(managerId)
    ) {
      throw new ApiError(400, "Invalid store or manager ID");
    }

    const [store, manager] = await Promise.all([
      Store.findById(storeId),
      User.findById(managerId),
    ]);

    if (!store) {
      throw new ApiError(404, "Store not found");
    }

    if (!manager || manager.role !== "manager") {
      throw new ApiError(404, "Store manager not found");
    }

    const existingAssignment = await Store.findOne({
      managerId,
      _id: { $ne: storeId },
      isActive: true,
    });

    if (existingAssignment) {
      throw new ApiError(409, "This manager is already assigned to another store");
    }

    store.managerId = new mongoose.Types.ObjectId(managerId);

    await store.save();

    return store.populate("managerId", "name email image role");
  },
};