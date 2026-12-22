
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { Store } from "../stores/store.model.js";
import { Product, type IProduct } from "./product.model.js";

interface ProductFilters {
  search?: string;
  categoryId?: string;
  storeId?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: string;
}

interface ProductUser {
  id: string;
  role: "admin" | "manager" | "customer";
}

const checkStoreAccess = async (
  storeId: string,
  user: ProductUser,
) => {
  if (!mongoose.isValidObjectId(storeId)) {
    throw new ApiError(400, "Invalid store ID");
  }

  const store = await Store.findById(storeId);

  if (!store) {
    throw new ApiError(404, "Store not found");
  }

  if (
    store.approvalStatus !== "approved" ||
    !store.isActive
  ) {
    throw new ApiError(
      403,
      "Store must be approved and active to manage products",
    );
  }

  if (
    user.role === "manager" &&
    store.managerId?.toString() !== user.id
  ) {
    throw new ApiError(403, "You can only manage your assigned store");
  }

  return store;
};

export const productService = {
  async createProduct(
    data: Omit<IProduct, "categoryId" | "storeId"> & {
      categoryId: string;
      storeId: string;
    },
    user: ProductUser,
  ) {
    await checkStoreAccess(data.storeId, user);

    if (!mongoose.isValidObjectId(data.categoryId)) {
      throw new ApiError(400, "Invalid category ID");
    }

    const existingProduct = await Product.findOne({
      slug: data.slug,
    });

    if (existingProduct) {
      throw new ApiError(409, "Product slug already exists");
    }

    return Product.create({
      ...data,
      categoryId: new mongoose.Types.ObjectId(data.categoryId),
      storeId: new mongoose.Types.ObjectId(data.storeId),
    });
  },

  async getAllProducts(filters: ProductFilters) {
    const {
      search,
      categoryId,
      storeId,
      minPrice,
      maxPrice,
      page = 1,
      limit = 12,
      sort = "newest",
    } = filters;

    const currentPage = Math.max(1, page);
    const perPage = Math.min(50, Math.max(1, limit));

    const activeStores = await Store.find({
      approvalStatus: "approved",
      isActive: true,
    }).select("_id");

    const activeStoreIds = activeStores.map((store) => store._id);

    const query = {
      isAvailable: true,
      storeId: {
        $in: activeStoreIds,
        ...(storeId && mongoose.isValidObjectId(storeId)
          ? { $eq: new mongoose.Types.ObjectId(storeId) }
          : {}),
      },
      ...(search?.trim()
        ? { $text: { $search: search.trim() } }
        : {}),
      ...(categoryId && mongoose.isValidObjectId(categoryId)
        ? { categoryId: new mongoose.Types.ObjectId(categoryId) }
        : {}),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? {
            price: {
              ...(minPrice !== undefined ? { $gte: minPrice } : {}),
              ...(maxPrice !== undefined ? { $lte: maxPrice } : {}),
            },
          }
        : {}),
    };

    const sortOptions: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
      name: { name: 1 },
    };

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate("categoryId")
        .populate("storeId", "name slug address")
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip((currentPage - 1) * perPage)
        .limit(perPage),

      Product.countDocuments(query),
    ]);

    return {
      products,
      pagination: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  },

  async getProductById(productId: string) {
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
    })
      .populate("categoryId")
      .populate("storeId", "name slug address");

    if (!product) {
      throw new ApiError(404, "Product not found");
    }

    return product;
  },

  async updateProduct(
    productId: string,
    data: Record<string, unknown>,
    user: ProductUser,
  ) {
    if (!mongoose.isValidObjectId(productId)) {
      throw new ApiError(400, "Invalid product ID");
    }

    const product = await Product.findById(productId);

    if (!product) {
      throw new ApiError(404, "Product not found");
    }

    await checkStoreAccess(product.storeId.toString(), user);

    const updateData = { ...data };

    if (typeof updateData.storeId === "string") {
      await checkStoreAccess(updateData.storeId, user);

      updateData.storeId = new mongoose.Types.ObjectId(
        updateData.storeId,
      );
    }

    if (typeof updateData.categoryId === "string") {
      if (!mongoose.isValidObjectId(updateData.categoryId)) {
        throw new ApiError(400, "Invalid category ID");
      }

      updateData.categoryId = new mongoose.Types.ObjectId(
        updateData.categoryId,
      );
    }

    if (
      typeof updateData.slug === "string" &&
      updateData.slug !== product.slug
    ) {
      const existingProduct = await Product.findOne({
        slug: updateData.slug,
        _id: { $ne: productId },
      });

      if (existingProduct) {
        throw new ApiError(409, "Product slug already exists");
      }
    }

    return Product.findByIdAndUpdate(
      productId,
      { $set: updateData },
      { new: true, runValidators: true },
    )
      .populate("categoryId")
      .populate("storeId", "name slug address");
  },

  async deactivateProduct(
    productId: string,
    user: ProductUser,
  ) {
    if (!mongoose.isValidObjectId(productId)) {
      throw new ApiError(400, "Invalid product ID");
    }

    const product = await Product.findById(productId);

    if (!product) {
      throw new ApiError(404, "Product not found");
    }

    await checkStoreAccess(product.storeId.toString(), user);

    product.isAvailable = false;

    await product.save();

    return product;
  },
};
