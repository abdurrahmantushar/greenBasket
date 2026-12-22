"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "./cart-context";

type CartDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, subtotal, deliveryCharge, total, itemCount } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.button
            type="button"
            aria-label="Close cart drawer"
            className="absolute inset-0 bg-black/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.28, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-[#EAF6E8] text-[#16852B]">
                  <ShoppingCart size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#202820]">Shopping Cart</h2>
                  <p className="text-xs text-gray-500">{itemCount} item{itemCount === 1 ? "" : "s"}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="flex size-10 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex size-20 items-center justify-center rounded-full bg-[#EAF6E8]">
                    <ShoppingBag size={34} className="text-[#16852B]" />
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold text-[#202820]">Your cart is empty</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-gray-500">
                    Add some fresh products to your basket and they will appear here.
                  </p>
                  <Link
                    href="/shop"
                    onClick={onClose}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#116B22]"
                  >
                    Start Shopping <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4 py-4">
                      <Link
                        href={`/products/${item.id}`}
                        onClick={onClose}
                        className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-[#F7FAF5]"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-contain p-2"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#16852B]">
                              {item.category}
                            </p>
                            <Link
                              href={`/products/${item.id}`}
                              onClick={onClose}
                              className="mt-1 block truncate text-sm font-bold text-[#202820] hover:text-[#16852B]"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 text-xs text-gray-400">{item.unit}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="shrink-0 rounded-md p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="flex h-9 items-center rounded-lg border border-gray-200">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label={`Decrease ${item.name} quantity`}
                              className="flex h-full w-8 items-center justify-center text-gray-500 transition hover:text-[#16852B]"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="min-w-7 text-center text-sm font-bold text-gray-800">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, 1)}
                              aria-label={`Increase ${item.name} quantity`}
                              className="flex h-full w-8 items-center justify-center text-gray-500 transition hover:text-[#16852B]"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <span className="text-sm font-extrabold text-[#16852B]">
                            ৳{item.price * item.quantity}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 bg-[#FAFCF9] px-5 py-5">
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-bold text-gray-800">৳{subtotal}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Delivery</span>
                  <span className="font-bold text-gray-800">
                    {deliveryCharge === 0 ? <span className="text-[#16852B]">FREE</span> : `৳${deliveryCharge}`}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-3">
                  <span className="text-base font-extrabold text-[#202820]">Total</span>
                  <span className="text-xl font-extrabold text-[#16852B]">৳{total}</span>
                </div>
              </div>

              {items.length > 0 && subtotal < 1000 && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#EEF7EA] px-3 py-2 text-xs font-semibold text-[#16852B]">
                  <Truck size={14} />
                  Add ৳{1000 - subtotal} more for free delivery
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link
                  href="/customer/cart"
                  onClick={onClose}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-[#16852B] px-4 text-sm font-bold text-[#16852B] transition hover:bg-[#F0F8ED]"
                >
                  View Cart
                </Link>
                <Link
                  href="/customer/checkout"
                  onClick={onClose}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#16852B] px-4 text-sm font-bold text-white transition hover:bg-[#116B22]"
                >
                  Checkout
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
