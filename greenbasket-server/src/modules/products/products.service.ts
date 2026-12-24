
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { Store } from "../stores/store.model.js";
import { Category } from "../categories/category.model.js";
import { uploadImageCloudinary } from "../../config/cloudinary.js";
import { Product, type IProduct } from "./product.model.js";

export interface ProductFilters {
  search?: string;
  categoryId?: string;
  storeId?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: "newest" | "oldest" | "priceLow" | "priceHigh" | "name";
  isFeatured?: boolean;
  discountOnly?: boolean;
  inStock?: boolean;
}

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

interface ProductUser {
  id: string;
  role: "admin" | "manager" | "customer";
}

type CreateProductData = Omit<IProduct, "categoryId" | "storeId" | "images"> & {
  categoryId: string;
  storeId?: string;
};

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

  if (store.approvalStatus !== "approved" || !store.isActive) {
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

const getManagerStore = async (managerId: string) => {
  const store = await Store.findOne({
    managerId: new mongoose.Types.ObjectId(managerId),
    approvalStatus: "approved",
    isActive: true,
  });

  if (!store) {
    throw new ApiError(
      403,
      "You need an approved and active assigned store to create products",
    );
  }

  return store;
};

export const productService = {
  async createProduct(
    data: CreateProductData,
    user: ProductUser,
    files: Express.Multer.File[] = [],
  ) {
    let storeId: string;

    if (user.role === "manager") {
      const store = await getManagerStore(user.id);
      storeId = store._id.toString();
    } else if (user.role === "admin") {
      if (!data.storeId) {
        throw new ApiError(400, "Store ID is required");
      }

      await checkStoreAccess(data.storeId, user);
      storeId = data.storeId;
    } else {
      throw new ApiError(403, "You are not allowed to create products");
    }

    if (!mongoose.isValidObjectId(data.categoryId)) {
      throw new ApiError(400, "Invalid category ID");
    }

    const category = await Category.findOne({
      _id: data.categoryId,
      isActive: true,
    });

    if (!category) {
      throw new ApiError(404, "Active category not found");
    }

    const existingProduct = await Product.findOne({
      slug: data.slug,
    });

    if (existingProduct) {
      throw new ApiError(409, "Product slug already exists");
    }

    if (files.length > 8) {
      throw new ApiError(400, "Maximum 8 images are allowed");
    }

    const uploadedImages = await Promise.all(
      files.map((file) => uploadImageCloudinary(file)),
    );

    const product = await Product.create({
      ...data,
      categoryId: new mongoose.Types.ObjectId(data.categoryId),
      storeId: new mongoose.Types.ObjectId(storeId),
      images: uploadedImages.map((image) => image.secure_url),
    });

    return product;
  },

  async getAllProducts(filters: ProductFilters) {
    const {
      search,
      categoryId,
      storeId,
      minPrice,
      maxPrice,
      isFeatured,
      discountOnly,
      inStock,
      page = 1,
      limit = 12,
      sort = "newest",
    } = filters;

    const currentPage = Math.max(1, page);
    const perPage = Math.min(50, Math.max(1, limit));

    const activeStores = await Store.find({
      approvalStatus: "approved",
      isActive: true,
    }).select("_id name slug");

    const activeStoreIds = activeStores.map((store) => store._id);
    const searchTerm = search?.trim();
    const escapedSearch = searchTerm
      ? escapeRegex(searchTerm)
      : undefined;

    const query = {
      isAvailable: true,
      ...(isFeatured !== undefined ? { isFeatured } : {}),
      ...(discountOnly ? { discount: { $gt: 0 } } : {}),
      ...(inStock ? { stock: { $gt: 0 } } : {}),
      storeId: {
        $in: activeStoreIds,
        ...(storeId && mongoose.isValidObjectId(storeId)
          ? { $eq: new mongoose.Types.ObjectId(storeId) }
          : {}),
      },
      ...(escapedSearch
        ? {
            $or: [
              { name: { $regex: escapedSearch, $options: "i" } },
              { description: { $regex: escapedSearch, $options: "i" } },
            ],
          }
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

      const sortOptions: Record<string, Record< string, 1 | -1 >> = {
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
      stores: activeStores,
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

      const category = await Category.findOne({
        _id: updateData.categoryId,
        isActive: true,
      });

      if (!category) {
        throw new ApiError(404, "Active category not found");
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
       {returnDocument: "after", runValidators: true },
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
