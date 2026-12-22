
import { api } from "@/lib/axios";

export interface CartProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  discount?: number;
  images: string[];
  stock: number;
  unit: string;
  isAvailable: boolean;
}

export interface CartItem {
  productId: CartProduct;
  quantity: number;
  _id?: string;
}

export interface Cart {
  _id: string;
  userId: string;
  items: CartItem[];
  createdAt?: string;
  updatedAt?: string;
}

export const cartService = {
  getCart: async (): Promise<Cart> => {
    const { data } = await api.get("/cart");
    return data.data;
  },

  addToCart: async (
    productId: string,
    quantity: number = 1,
  ): Promise<Cart> => {
    const { data } = await api.post("/cart/items", {
      productId,
      quantity,
    });

    return data.data;
  },

  updateCartItem: async (
    productId: string,
    quantity: number,
  ): Promise<Cart> => {
    const { data } = await api.patch(`/cart/items/${productId}`, {
      quantity,
    });

    return data.data;
  },

  removeCartItem: async (productId: string): Promise<Cart> => {
    const { data } = await api.delete(`/cart/items/${productId}`);
    return data.data;
  },

  clearCart: async (): Promise<void> => {
    await api.delete("/cart");
  },
};
