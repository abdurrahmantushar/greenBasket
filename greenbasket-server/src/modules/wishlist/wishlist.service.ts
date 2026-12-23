
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { Wishlist } from "./wishlist.model.js";
import { Product } from "../products/product.model.js";
import { Store } from "../stores/store.model.js";

interface WishlistUser {
  id: string;
  role: "admin" | "manager" | "customer";
}

const getActiveProduct = async (productId: string) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new ApiError(400, "Invalid product ID");
  }

  const activeStores = await Store.find({
    approvalStatus: "approved",
    isActive: true,
  }).select("_id");

  const activeStoreIds = activeStores.map((store) => store._id);

  const product = await Product.findOne({
    _id: productId,
    isAvailable: true,
    storeId: { $in: activeStoreIds },
  });

  if (!product) {
    throw new ApiError(404, "Available product not found");
  }

  return product;
};

const getCustomerWishlist = async (userId: string) => {
  return Wishlist.findOneAndUpdate(
    { userId: new mongoose.Types.ObjectId(userId) },
    {
      $setOnInsert: {
        userId: new mongoose.Types.ObjectId(userId),
        productIds: [],
      },
    },
        {
        returnDocument: "after",
        upsert: true,
        setDefaultsOnInsert: true,
        }
  );
};

export const wishlistService = {
  async getWishlist(user: WishlistUser) {
    if (user.role !== "customer") {
      throw new ApiError(403, "Only customers can access wishlist");
    }

    const wishlist = await getCustomerWishlist(user.id);

    const activeStores = await Store.find({
      approvalStatus: "approved",
      isActive: true,
    }).select("_id");

    const activeStoreIds = activeStores.map((store) => store._id);

    const products = await Product.find({
      _id: { $in: wishlist.productIds },
      isAvailable: true,
      storeId: { $in: activeStoreIds },
    })
      .populate("categoryId")
      .populate("storeId", "name slug address")
      .sort({ createdAt: -1 });

    return {
      _id: wishlist._id,
      products,
      total: products.length,
    };
  },

  async addToWishlist(
    productId: string,
    user: WishlistUser,
  ) {
    if (user.role !== "customer") {
      throw new ApiError(403, "Only customers can add products to wishlist");
    }

    const product = await getActiveProduct(productId);
    const wishlist = await getCustomerWishlist(user.id);

        const alreadyExists = wishlist.productIds.some(
        (id: mongoose.Types.ObjectId) =>
            id.toString() === product._id.toString(),
        );

    if (alreadyExists) {
      throw new ApiError(409, "Product already exists in wishlist");
    }

    wishlist.productIds.push(product._id);

    await wishlist.save();

    return this.getWishlist(user);
  },

  async removeFromWishlist(
    productId: string,
    user: WishlistUser,
  ) {
    if (user.role !== "customer") {
      throw new ApiError(403, "Only customers can remove wishlist products");
    }

    if (!mongoose.isValidObjectId(productId)) {
      throw new ApiError(400, "Invalid product ID");
    }

    const wishlist = await getCustomerWishlist(user.id);

        const productExists = wishlist.productIds.some(
        (id: mongoose.Types.ObjectId) => id.toString() === productId,
        );

    if (!productExists) {
      throw new ApiError(404, "Product not found in wishlist");
    }

    wishlist.productIds = wishlist.productIds.filter(
    (id: mongoose.Types.ObjectId) => id.toString() !== productId,
    );

    await wishlist.save();

    return this.getWishlist(user);
  },
};
