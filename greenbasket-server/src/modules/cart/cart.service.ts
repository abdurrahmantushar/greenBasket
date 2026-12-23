
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { Product } from "../products/product.model.js";
import { Cart, type ICartItem } from "./cart.model.js";

export const cartService = {
  async getCart(userId: string) {
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = await Cart.create({
        userId,
        items: [],
      });
    }

    return Cart.findById(cart._id).populate({
      path: "items.productId",
      select: "name slug price discount images stock unit isAvailable storeId",
      populate: {
        path: "storeId",
        select: "name slug",
      },
    });
  },

  async addToCart(
    userId: string,
    productId: string,
    quantity: number,
  ) {
    if (!mongoose.isValidObjectId(productId)) {
      throw new ApiError(400, "Invalid product ID");
    }

    const product = await Product.findById(productId);

    if (!product || !product.isAvailable) {
      throw new ApiError(404, "Product is unavailable");
    }

    if (product.stock < quantity) {
      throw new ApiError(400, "Insufficient product stock");
    }

    const cart = await Cart.findOne({ userId });

    const existingItem = cart?.items.find(
      (item: ICartItem) => item.productId.toString() === productId,
    );

    const updatedQuantity =
      (existingItem?.quantity || 0) + quantity;

    if (updatedQuantity > product.stock) {
      throw new ApiError(
        400,
        `Only ${product.stock} items are available`,
      );
    }

    const updatedCart = await Cart.findOneAndUpdate(
      { userId },
      existingItem
        ? {
            $set: {
              "items.$[item].quantity": updatedQuantity,
            },
          }
        : {
            $push: {
              items: {
                productId: new mongoose.Types.ObjectId(productId),
                quantity,
              },
            },
          },
      {
        returnDocument: "after",
        upsert: !existingItem,
        arrayFilters: existingItem
          ? [{ "item.productId": new mongoose.Types.ObjectId(productId) }]
          : undefined,
      },
    ).populate({
      path: "items.productId",
      select: "name slug price discount images stock unit isAvailable storeId",
    });

    return updatedCart;
  },

  async updateCartItem(
    userId: string,
    productId: string,
    quantity: number,
  ) {
    if (!mongoose.isValidObjectId(productId)) {
      throw new ApiError(400, "Invalid product ID");
    }

    const product = await Product.findById(productId);

    if (!product || !product.isAvailable) {
      throw new ApiError(404, "Product is unavailable");
    }

    if (quantity > product.stock) {
      throw new ApiError(
        400,
        `Only ${product.stock} items are available`,
      );
    }

    const cart = await Cart.findOneAndUpdate(
      {
        userId,
        "items.productId": new mongoose.Types.ObjectId(productId),
      },
      {
        $set: {
          "items.$.quantity": quantity,
        },
      },
      {
        returnDocument: "after",
      },
    ).populate({
      path: "items.productId",
      select: "name slug price discount images stock unit isAvailable storeId",
    });

    if (!cart) {
      throw new ApiError(404, "Cart item not found");
    }

    return cart;
  },

  async removeCartItem(userId: string, productId: string) {
    if (!mongoose.isValidObjectId(productId)) {
      throw new ApiError(400, "Invalid product ID");
    }

    const cart = await Cart.findOneAndUpdate(
      { userId },
      {
        $pull: {
          items: {
            productId: new mongoose.Types.ObjectId(productId),
          },
        },
      },
      { returnDocument: "after" },
    ).populate({
      path: "items.productId",
      select: "name slug price discount images stock unit isAvailable storeId",
    });

    if (!cart) {
      throw new ApiError(404, "Cart not found");
    }

    return cart;
  },

  async clearCart(userId: string) {
    const cart = await Cart.findOneAndUpdate(
      { userId },
      { $set: { items: [] } },
      { returnDocument: "after" },
    );

    if (!cart) {
      throw new ApiError(404, "Cart not found");
    }

    return cart;
  },
};
