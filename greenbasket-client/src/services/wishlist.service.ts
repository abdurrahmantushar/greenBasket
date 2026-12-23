
import { api } from "@/lib/axios";
import type { Product } from "./product.service";

export interface WishlistResponse {
  _id: string;
  products: Product[];
  total: number;
}

export const WISHLIST_UPDATED_EVENT = "greenbasket:wishlist-updated";

const notifyWishlistUpdate = (total: number) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(WISHLIST_UPDATED_EVENT, {
        detail: { total },
      }),
    );
  }
};

export const wishlistService = {
  getWishlist: async (): Promise<WishlistResponse> => {
    const { data } = await api.get("/wishlist");
    return data.data;
  },

  addToWishlist: async (productId: string): Promise<WishlistResponse> => {
    const { data } = await api.post(`/wishlist/${productId}`);
    const wishlist: WishlistResponse = data.data;

    notifyWishlistUpdate(wishlist.total);

    return wishlist;
  },

  removeFromWishlist: async (
    productId: string,
  ): Promise<WishlistResponse> => {
    const { data } = await api.delete(`/wishlist/${productId}`);
    const wishlist: WishlistResponse = data.data;

    notifyWishlistUpdate(wishlist.total);

    return wishlist;
  },
};
