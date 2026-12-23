
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { User } from "../users/user.model.js";
import { Store } from "./store.model.js";

interface StoreUser {
  id: string;
  role: "admin" | "manager" | "customer";
}

interface StoreData {
  _id: string;
  name: string;
  isActive: boolean;
  approvalStatus: "pending" | "approved" | "rejected" | "suspended";
  managerId?: {
    _id: string;
  } | string | null;
}
interface CreateStoreData {
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  address: string;
  phone: string;
  email?: string;
}

export const storeService = {
  async createStore(data: CreateStoreData, user: StoreUser) {
    if (user.role !== "admin" && user.role !== "manager") {
      throw new ApiError(403, "You are not allowed to create a store");
    }

    const existingStore = await Store.findOne({ slug: data.slug });

    if (existingStore) {
      throw new ApiError(409, "A store with this slug already exists");
    }

    if (!mongoose.isValidObjectId(user.id)) {
      throw new ApiError(400, "Invalid user ID");
    }

    if (user.role === "manager") {
      const existingRequest = await Store.findOne({
        managerId: new mongoose.Types.ObjectId(user.id),
        approvalStatus: { $in: ["pending", "approved"] },
      });

      if (existingRequest) {
        throw new ApiError(
          409,
          "You already have a pending or approved store",
        );
      }
    }

    const storeData =
      user.role === "admin"
        ? {
            ...data,
            approvalStatus: "approved" as const,
            isActive: true,
          }
        : {
            ...data,
            managerId: new mongoose.Types.ObjectId(user.id),
            approvalStatus: "pending" as const,
            isActive: false,
          };

    return Store.create(storeData);
  },

  async getAllStores() {
    return Store.find()
      .populate("managerId", "name email image role")
      .sort({ createdAt: -1 });
  },

  async getPendingStores() {
    return Store.find({ approvalStatus: "pending" })
      .populate("managerId", "name email image role")
      .sort({ createdAt: -1 });
  },

  async getMyStore(managerId: string) {
    if (!mongoose.isValidObjectId(managerId)) {
      throw new ApiError(400, "Invalid manager ID");
    }

    const store = await Store.findOne({
      managerId: new mongoose.Types.ObjectId(managerId),
    }).populate("managerId", "name email image role");

    if (!store) {
      throw new ApiError(404, "You have not submitted a store request");
    }

    return store;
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
       {returnDocument: "after", runValidators: true },
    ).populate("managerId", "name email image role");
  },

  async approveStore(storeId: string) {
    if (!mongoose.isValidObjectId(storeId)) {
      throw new ApiError(400, "Invalid store ID");
    }

    const store = await Store.findById(storeId);

    if (!store) {
      throw new ApiError(404, "Store not found");
    }

    if (store.approvalStatus !== "pending") {
      throw new ApiError(400, "Only pending store requests can be approved");
    }

    if (!store.managerId) {
      throw new ApiError(400, "This store has no assigned manager");
    }

    store.approvalStatus = "approved";
    store.isActive = true;
    store.rejectionReason = "";

    await store.save();

    return store.populate("managerId", "name email image role");
  },

  async rejectStore(storeId: string, reason: string) {
    if (!mongoose.isValidObjectId(storeId)) {
      throw new ApiError(400, "Invalid store ID");
    }

    if (!reason?.trim()) {
      throw new ApiError(400, "Rejection reason is required");
    }

    const store = await Store.findById(storeId);

    if (!store) {
      throw new ApiError(404, "Store not found");
    }

    if (store.approvalStatus !== "pending") {
      throw new ApiError(400, "Only pending store requests can be rejected");
    }

    store.approvalStatus = "rejected";
    store.isActive = false;
    store.rejectionReason = reason.trim();

    await store.save();

    return store.populate("managerId", "name email image role");
  },

  async deactivateStore(storeId: string) {
    if (!mongoose.isValidObjectId(storeId)) {
      throw new ApiError(400, "Invalid store ID");
    }

    const store = await Store.findById(storeId);

    if (!store) {
      throw new ApiError(404, "Store not found");
    }

    store.isActive = false;
    store.approvalStatus = "suspended";

    await store.save();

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

  if (
    store.approvalStatus !== "approved" ||
    !store.isActive
  ) {
    throw new ApiError(
      400,
      "Only approved and active stores can be assigned",
    );
  }

  if (store.managerId?.toString() === managerId) {
    return store.populate("managerId", "name email image role");
  }

  const existingAssignment = await Store.findOne({
    managerId: new mongoose.Types.ObjectId(managerId),
    approvalStatus: "approved",
    isActive: true,
    _id: { $ne: store._id },
  });

  if (existingAssignment) {
    throw new ApiError(
      409,
      "This manager is already assigned to another active store",
    );
  }

  store.managerId = new mongoose.Types.ObjectId(managerId);

  await store.save();

  return store.populate("managerId", "name email image role");
},

};
