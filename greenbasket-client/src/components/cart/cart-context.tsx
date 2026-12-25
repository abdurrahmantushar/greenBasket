
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { cartService } from "@/services/cart.service";
import { orderService } from "@/services/order.service";
import { useSession } from "@/lib/auth-client";

export type CartItem = {
  id: string;
  name: string;
  category: string;
  image: string;
  price: number;
  oldPrice: number;
  quantity: number;
  unit: string;
  stock: number;
};

type CartContextValue = {
  items: CartItem[];
  loading: boolean;
  deliveryLoading: boolean;
  hasPreviousOrder: boolean | null;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => Promise<void>;
  updateQuantity: (id: string, change: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  subtotal: number;
  originalTotal: number;
  deliveryCharge: number;
  total: number;
  totalSavings: number;
  itemCount: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
};

type BackendProduct = {
  _id: string;
  name: string;
  price: number;
  discount?: number;
  images?: string[];
  stock: number;
  unit: string;
  isAvailable: boolean;
  storeId?: {
    name?: string;
    slug?: string;
  } | string;
};

type BackendCart = {
  items: {
    _id?: string;
    productId: BackendProduct | string;
    quantity: number;
  }[];
};

const CartContext = createContext<CartContextValue | null>(null);

const normalizeCart = (cart: BackendCart): CartItem[] => {
  return (cart.items || [])
    .filter(
      (item) =>
        typeof item.productId === "object" &&
        item.productId !== null,
    )
    .map((item) => {
      const product = item.productId as BackendProduct;
      const price = Number(product.price) || 0;
      const discount = Number(product.discount) || 0;

      const oldPrice =
        discount > 0 && discount < 100
          ? Math.round(price / (1 - discount / 100))
          : price;

      return {
        id: product._id,
        name: product.name,
        category:
          typeof product.storeId === "object"
            ? product.storeId?.name || "Grocery"
            : "Grocery",
        image:
          product.images?.[0] ||
          "/images/products/product-placeholder.png",
        price,
        oldPrice,
        quantity: item.quantity,
        unit: product.unit || "1 unit",
        stock: product.stock,
      };
    });
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deliveryLoading, setDeliveryLoading] = useState(true);
  const [hasPreviousOrder, setHasPreviousOrder] = useState<boolean | null>(
    null,
  );

  const isCustomer = session?.user?.role === "customer";

  const fetchCart = useCallback(async () => {
    if (!isCustomer) {
      setItems([]);
      setHasPreviousOrder(null);
      setLoading(false);
      setDeliveryLoading(false);
      return;
    }

    setLoading(true);
    setDeliveryLoading(true);

    const [cartResult, orderResult] = await Promise.allSettled([
      cartService.getCart(),
      orderService.getMyOrders({ page: 1, limit: 1 }),
    ]);

    if (cartResult.status === "fulfilled") {
      setItems(normalizeCart(cartResult.value as BackendCart));
    } else {
      console.error("Failed to load cart:", cartResult.reason);
      setItems([]);
    }

    if (orderResult.status === "fulfilled") {
      setHasPreviousOrder(orderResult.value.pagination.total > 0);
    } else {
      console.error(
        "Failed to check previous orders:",
        orderResult.reason,
      );
      setHasPreviousOrder(null);
    }

    setLoading(false);
    setDeliveryLoading(false);
  }, [isCustomer]);

  useEffect(() => {
    if (isPending) return;

    if (!isCustomer) {
      setItems([]);
      setHasPreviousOrder(null);
      setLoading(false);
      setDeliveryLoading(false);
      return;
    }

    fetchCart();
  }, [isPending, isCustomer, fetchCart]);

  const addItem = async (
    item: Omit<CartItem, "quantity">,
    quantity = 1,
  ) => {
    if (!isCustomer) {
      throw new Error("Only customers can add products to cart");
    }

    await cartService.addToCart(item.id, quantity);
    await fetchCart();
  };

  const updateQuantity = async (id: string, change: number) => {
    if (!isCustomer) {
      throw new Error("Only customers can update their cart");
    }

    const currentItem = items.find((item) => item.id === id);

    if (!currentItem) return;

    const newQuantity = Math.max(
      1,
      Math.min(currentItem.stock, currentItem.quantity + change),
    );

    if (newQuantity === currentItem.quantity) return;

    await cartService.updateCartItem(id, newQuantity);
    await fetchCart();
  };

  const removeItem = async (id: string) => {
    if (!isCustomer) {
      throw new Error("Only customers can remove cart items");
    }

    await cartService.removeCartItem(id);
    await fetchCart();
  };

  const clearCart = async () => {
    if (!isCustomer) {
      throw new Error("Only customers can clear their cart");
    }

    await cartService.clearCart();
    setItems([]);
  };

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
    [items],
  );

  const originalTotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.oldPrice * item.quantity,
        0,
      ),
    [items],
  );

  const deliveryCharge =
    items.length === 0 || hasPreviousOrder === null
      ? 0
      : hasPreviousOrder
        ? 60
        : 0;

  const totalSavings = originalTotal - subtotal;
  const total = subtotal + deliveryCharge;

  const itemCount = useMemo(
    () =>
      items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        deliveryLoading,
        hasPreviousOrder,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        subtotal,
        originalTotal,
        deliveryCharge,
        total,
        totalSavings,
        itemCount,
        cartDrawerOpen,
        setCartDrawerOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}
