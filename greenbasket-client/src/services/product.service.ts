
import { api } from "@/lib/axios";

export interface ProductCategory {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductStore {
  _id: string;
  name: string;
  slug: string;
  address?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: ProductCategory;
  storeId: ProductStore;
  price: number;
  discount: number;
  images: string[];
  stock: number;
  unit: string;
  isAvailable: boolean;
  isFeatured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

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

export interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductListResponse {
  products: Product[];
  stores?: ProductStore[];
  pagination: ProductPagination;
}

export const productService = {
  getAllProducts: async (
    filters: ProductFilters = {},
  ): Promise<ProductListResponse> => {
    const { data } = await api.get("/products", {
      params: filters,
    });

    return data.data;
  },

  getProductById: async (id: string): Promise<Product> => {
    const { data } = await api.get(`/products/${id}`);

    return data.data;
  },
};
