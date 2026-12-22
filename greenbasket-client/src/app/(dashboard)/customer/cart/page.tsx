"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Tag,
  Truck,
  ShieldCheck,
  Leaf,
  ShoppingCart,
  CheckCircle2,
  TicketPercent,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-context";

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, deliveryCharge, totalSavings, itemCount } = useCart();
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(false);

  const discount = appliedCoupon ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal + deliveryCharge - discount;
  const displayedSavings = totalSavings + discount;

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === "GREEN10") {
      setAppliedCoupon(true);
    } else {
      setAppliedCoupon(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7FAF5]">
      <section className="relative overflow-hidden bg-gradient-to-r from-[#EAF6E8] via-[#F4FAF1] to-[#F9FCF7]">
        <div className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full bg-[#16852B]/5 blur-3xl" />

        <div className="relative mx-auto max-w-[1450px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="transition hover:text-[#16852B]">
              Home
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#16852B]">Shopping Cart</span>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-5">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <ShoppingBag size={19} className="text-[#16852B]" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#16852B]">
                  Your Shopping Basket
                </span>
              </div>

              <h1 className="text-3xl font-extrabold text-[#202820] sm:text-4xl lg:text-5xl">
                Shopping Cart
              </h1>

              <p className="mt-3 text-sm text-gray-500 sm:text-base">
                Review your fresh picks before checking out.
              </p>
            </div>

            <div className="flex size-16 items-center justify-center rounded-2xl bg-white shadow-sm sm:size-20">
              <div className="relative">
                <ShoppingCart size={32} className="text-[#16852B]" />
                <span className="absolute -right-3 -top-3 flex size-6 items-center justify-center rounded-full bg-[#E62E20] text-xs font-bold text-white">
                  {itemCount}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1450px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_420px]">
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#202820]">
                  Cart Items
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  {items.length} different product{items.length === 1 ? "" : "s"} in your basket
                </p>
              </div>

              <Link
                href="/shop"
                className="flex items-center gap-2 text-sm font-bold text-[#16852B] transition hover:gap-3"
              >
                Continue Shopping <ArrowRight size={17} />
              </Link>
            </div>

            {items.length > 0 ? (
              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="hidden grid-cols-[1fr_110px_120px_40px] items-center gap-4 border-b border-gray-100 bg-[#FAFCF9] px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-400 sm:grid">
                  <span>Product</span>
                  <span className="text-center">Price</span>
                  <span className="text-center">Quantity</span>
                  <span />
                </div>

                <div className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 sm:px-6 sm:py-6"
                    >
                      <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_110px_120px_40px] sm:gap-4">
                        <div className="flex min-w-0 items-center gap-4">
                          <Link
                            href={`/products/${item.id}`}
                            className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-[#F5F9F2] sm:size-28"
                          >
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="112px"
                              className="object-contain p-2 transition duration-300 hover:scale-110"
                            />
                          </Link>

                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#16852B]">
                              {item.category}
                            </p>
                            <Link
                              href={`/products/${item.id}`}
                              className="mt-1 block text-sm font-extrabold text-[#202820] transition hover:text-[#16852B] sm:text-base"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-1 text-xs text-gray-400">
                              Weight: {item.unit}
                            </p>
                            <div className="mt-2 flex items-center gap-2 sm:hidden">
                              <span className="font-extrabold text-[#16852B]">
                                ৳{item.price}
                              </span>
                              <span className="text-xs text-gray-400 line-through">
                                ৳{item.oldPrice}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="hidden text-center sm:block">
                          <p className="font-extrabold text-[#202820]">
                            ৳{item.price}
                          </p>
                          <p className="mt-1 text-xs text-gray-400 line-through">
                            ৳{item.oldPrice}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-center">
                          <span className="text-xs font-semibold text-gray-400 sm:hidden">
                            Quantity
                          </span>
                          <div className="flex h-10 items-center rounded-lg border border-gray-200">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label={`Decrease ${item.name} quantity`}
                              className="flex h-full w-9 items-center justify-center text-gray-500 transition hover:text-[#16852B]"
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
                              className="flex h-full w-9 items-center justify-center text-gray-500 transition hover:text-[#16852B]"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end">
                          <span className="text-xs font-semibold text-gray-400 sm:hidden">
                            Item Total
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-extrabold text-[#16852B]">
                              ৳{item.price * item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="flex size-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-[#FAFCF9] px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#16852B]">
                    <CheckCircle2 size={16} />
                    Fresh products selected for you
                  </div>

                  <Link
                    href="/shop"
                    className="text-xs font-bold text-gray-500 transition hover:text-[#16852B]"
                  >
                    + Add More Items
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
                <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#EAF6E8]">
                  <ShoppingBag size={34} className="text-[#16852B]" />
                </div>
                <h3 className="mt-5 text-xl font-extrabold text-[#202820]">
                  Your Cart is Empty!
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Looks like you haven&apos;t added anything to your basket yet.
                  Explore our fresh grocery collection.
                </p>
                <Link
                  href="/shop"
                  className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-[#16852B] px-6 text-sm font-bold text-white transition hover:bg-[#116B22]"
                >
                  Start Shopping <ArrowRight size={17} />
                </Link>
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF6E8]">
                  <Truck size={21} className="text-[#16852B]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">
                    Free Delivery
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    On orders over ৳1,000
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF6E8]">
                  <ShieldCheck size={21} className="text-[#16852B]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">
                    Secure Shopping
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Safe and reliable checkout
                  </p>
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="bg-[#16852B] px-6 py-5 text-white">
                <div className="flex items-center gap-2">
                  <ShoppingBag size={20} />
                  <h2 className="text-lg font-extrabold">Order Summary</h2>
                </div>
                <p className="mt-1 text-xs text-white/75">
                  Your purchase at a glance
                </p>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                <div>
                  <label className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                    <TicketPercent size={17} className="text-[#16852B]" />
                    Have a Coupon?
                  </label>

                  <div className="flex gap-2">
                    <input
                      value={coupon}
                      onChange={(event) => {
                        setCoupon(event.target.value);
                        setAppliedCoupon(false);
                      }}
                      placeholder="Enter coupon code"
                      className="h-11 min-w-0 flex-1 rounded-lg border border-gray-200 px-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-[#16852B]/10"
                    />
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={items.length === 0 || !coupon.trim()}
                      className="rounded-lg bg-[#EAF6E8] px-4 text-xs font-bold text-[#16852B] transition hover:bg-[#16852B] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </div>

                  {appliedCoupon && (
                    <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-[#16852B]">
                      <CheckCircle2 size={14} />
                      GREEN10 applied! 10% discount added.
                    </p>
                  )}

                  <p className="mt-2 text-[11px] text-gray-400">
                    Try code: <span className="font-bold text-[#16852B]">GREEN10</span>
                  </p>
                </div>

                <div className="border-t border-dashed border-gray-200" />

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-bold text-gray-800">
                      ৳{subtotal}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">Delivery Charge</span>
                    <span className="font-bold text-gray-800">
                      {deliveryCharge === 0 ? (
                        <span className="text-[#16852B]">FREE</span>
                      ) : (
                        `৳${deliveryCharge}`
                      )}
                    </span>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Coupon Discount</span>
                      <span className="font-bold text-[#16852B]">
                        -৳{discount}
                      </span>
                    </div>
                  )}

                  {items.length > 0 && subtotal < 1000 && (
                    <div className="rounded-lg bg-[#F2F8EF] p-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#16852B]">
                        <Truck size={15} />
                        Add ৳{1000 - subtotal} more for free delivery!
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-green-100">
                        <div
                          className="h-full rounded-full bg-[#16852B]"
                          style={{
                            width: `${Math.min((subtotal / 1000) * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-dashed border-gray-200" />

                <div className="flex items-center justify-between">
                  <span className="text-base font-extrabold text-[#202820]">
                    Total Amount
                  </span>
                  <span className="text-2xl font-extrabold text-[#16852B]">
                    ৳{total}
                  </span>
                </div>

                {displayedSavings > 0 && (
                  <div className="flex items-center gap-2 rounded-lg bg-[#EAF6E8] p-3 text-xs font-bold text-[#16852B]">
                    <Tag size={15} />
                    You&apos;re saving ৳{displayedSavings} on this order!
                  </div>
                )}

                <Link
                  href={items.length === 0 ? "#" : "/customer/checkout"}
                  aria-disabled={items.length === 0}
                  className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#116B22] hover:shadow-xl ${
                    items.length === 0 ? "pointer-events-none bg-[#16852B]/50" : "bg-[#16852B]"
                  }`}
                >
                  Proceed to Checkout
                  <ArrowRight size={18} />
                </Link>

                <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400">
                  <ShieldCheck size={14} className="text-[#16852B]" />
                  Safe and secure shopping experience
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E5EFE1] bg-[#EFF7EC] p-4">
              <Leaf size={25} className="shrink-0 text-[#16852B]" />
              <p className="text-xs leading-5 text-gray-600">
                <span className="font-bold text-[#16852B]">
                  Freshness Guaranteed!
                </span>{" "}
                We carefully select fresh products for every order.
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-10">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-[#16852B]"
          >
            <ArrowLeft size={17} />
            Continue Exploring Products
          </Link>
        </div>
      </section>
    </main>
  );
}
