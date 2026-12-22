"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type CartItem = {
  id: number;
  name: string;
  category: string;
  image: string;
  price: number;
  oldPrice: number;
  quantity: number;
  unit: string;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (id: number, change: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
  subtotal: number;
  originalTotal: number;
  deliveryCharge: number;
  total: number;
  totalSavings: number;
  itemCount: number;
};

const initialItems: CartItem[] = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "Fruits & Vegetables",
    image: "/images/products/apples.png",
    price: 180,
    oldPrice: 220,
    quantity: 2,
    unit: "1 kg",
  },
  {
    id: 2,
    name: "Organic Fresh Milk",
    category: "Dairy & Eggs",
    image: "/images/products/fresh-milk.png",
    price: 90,
    oldPrice: 110,
    quantity: 1,
    unit: "1 L",
  },
  {
    id: 3,
    name: "Fresh Green Broccoli",
    category: "Fresh Vegetables",
    image: "/images/products/broccoli.png",
    price: 120,
    oldPrice: 150,
    quantity: 2,
    unit: "500 g",
  },
];

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(initialItems);

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((entry) => entry.id === item.id);
      if (existing) {
        return current.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry
        );
      }
      return [...current, { ...item, quantity }];
    });
  };

  const updateQuantity = (id: number, change: number) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item
      )
    );
  };

  const removeItem = (id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  const clearCart = () => setItems([]);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items]
  );
  const originalTotal = useMemo(
    () => items.reduce((total, item) => total + item.oldPrice * item.quantity, 0),
    [items]
  );
  const deliveryCharge = items.length === 0 ? 0 : subtotal >= 1000 ? 0 : 60;
  const totalSavings = originalTotal - subtotal;
  const total = subtotal + deliveryCharge;
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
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
