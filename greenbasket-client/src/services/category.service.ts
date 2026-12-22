
import { api } from "@/lib/axios";

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryPayload {
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

export const categoryService = {
  getAllCategories: async (search?: string): Promise<Category[]> => {
    const { data } = await api.get("/categories", {
      params: search ? { search } : {},
    });

    return data.data;
  },

  getCategoryById: async (id: string): Promise<Category> => {
    const { data } = await api.get(`/categories/${id}`);
    return data.data;
  },

  createCategory: async (
    payload: CategoryPayload,
  ): Promise<Category> => {
    const { data } = await api.post("/categories", payload);
    return data.data;
  },

  updateCategory: async (
    id: string,
    payload: Partial<CategoryPayload>,
  ): Promise<Category> => {
    const { data } = await api.patch(`/categories/${id}`, payload);
    return data.data;
  },

  deactivateCategory: async (id: string): Promise<Category> => {
    const { data } = await api.patch(`/categories/${id}/deactivate`);
    return data.data;
  },
};
