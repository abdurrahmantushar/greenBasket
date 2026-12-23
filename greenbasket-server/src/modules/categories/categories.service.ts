
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { Category } from "./category.model.js";

interface CategoryFilters {
  search?: string;
}

export const categoryService = {
  async createCategory(data: {
    name: string;
    slug: string;
    description?: string;
    image?: string;
  }) {
    const existingCategory = await Category.findOne({
      $or: [{ name: data.name }, { slug: data.slug }],
    });

    if (existingCategory) {
      throw new ApiError(409, "Category name or slug already exists");
    }

    return Category.create(data);
  },

  async getAllCategories(filters: CategoryFilters = {}) {
    const query = {
      isActive: true,
      ...(filters.search
        ? { $text: { $search: filters.search.trim() } }
        : {}),
    };

    return Category.find(query).sort({ name: 1 });
  },

  async getCategoryById(categoryId: string) {
    if (!mongoose.isValidObjectId(categoryId)) {
      throw new ApiError(400, "Invalid category ID");
    }

    const category = await Category.findOne({
      _id: categoryId,
      isActive: true,
    });

    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    return category;
  },

  async updateCategory(
    categoryId: string,
    data: {
      name?: string;
      slug?: string;
      description?: string;
      image?: string;
      isActive?: boolean;
    },
  ) {
    if (!mongoose.isValidObjectId(categoryId)) {
      throw new ApiError(400, "Invalid category ID");
    }

    const category = await Category.findById(categoryId);

    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    if (data.name || data.slug) {
      const existingCategory = await Category.findOne({
        _id: { $ne: categoryId },
        $or: [
          ...(data.name ? [{ name: data.name }] : []),
          ...(data.slug ? [{ slug: data.slug }] : []),
        ],
      });

      if (existingCategory) {
        throw new ApiError(409, "Category name or slug already exists");
      }
    }

    return Category.findByIdAndUpdate(
      categoryId,
      { $set: data },
      { returnDocument: "after", runValidators: true },
    );
  },

  async deactivateCategory(categoryId: string) {
    if (!mongoose.isValidObjectId(categoryId)) {
      throw new ApiError(400, "Invalid category ID");
    }

    const category = await Category.findByIdAndUpdate(
      categoryId,
      { $set: { isActive: false } },
      { returnDocument: "after" },
    );

    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    return category;
  },
};
