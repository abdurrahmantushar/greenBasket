
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  CreditCard,
  Banknote,
  ShoppingBag,
  Loader2,
  ShieldCheck,
  Truck,
  PackageCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-context";
import {
  orderService,
  type CreateOrderData,
  type PaymentMethod,
} from "@/services/order.service";

export default function CheckoutPage() {
  const router = useRouter();

  const {
    items,
    subtotal,
    deliveryCharge,
    total,
    totalSavings,
    clearCart,
    deliveryLoading,
    hasPreviousOrder,
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    note: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    if (deliveryLoading || hasPreviousOrder === null) {
      toast.error("Please wait while we verify your delivery charge.");
      return;
    }

    if (!formData.name.trim() || !formData.phone.trim() ||
        !formData.address.trim() || !formData.city.trim()) {
      toast.error("Please fill in all required delivery details.");
      return;
    }

    setLoading(true);

    try {
      const payload: CreateOrderData = {
        deliveryAddress: {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          city: formData.city.trim(),
          ...(formData.postalCode.trim()
            ? { postalCode: formData.postalCode.trim() }
            : {}),
        },
        paymentMethod,
        ...(formData.note.trim()
          ? { note: formData.note.trim() }
          : {}),
      };

      const orders = await orderService.createOrder(payload);

      if (!orders || orders.length === 0) {
        throw new Error("Order could not be created.");
      }

      await clearCart();

      toast.success("Your order has been placed successfully!");
      router.push("/customer/orders");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while placing your order."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-[#16852B]/10";

  if (items.length === 0 && !loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-[#16852B]">
          <ShoppingBag size={36} />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          Your Cart is Empty
        </h1>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          Add some fresh products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 rounded-xl bg-[#16852B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#116D23]"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/customer/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#16852B]"
        >
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#16852B]">
            Secure Checkout
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            Complete Your Order
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Provide your delivery information and choose your payment method.
          </p>
        </div>

        <form onSubmit={handleCheckout}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
                    <MapPin size={21} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Delivery Address
                    </h2>
                    <p className="text-xs text-gray-500">
                      Where should we deliver your groceries?
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        className={`${inputClass} pl-11`}
                        minLength={2}
                        maxLength={80}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="01XXXXXXXXX"
                        className={`${inputClass} pl-11`}
                        minLength={7}
                        maxLength={20}
                        required
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="address"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Street Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="House, road, area and landmark"
                      className={inputClass}
                      minLength={5}
                      maxLength={300}
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="city"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter your city"
                      className={inputClass}
                      minLength={2}
                      maxLength={80}
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="postalCode"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Postal Code
                    </label>
                    <input
                      id="postalCode"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      placeholder="Optional"
                      className={inputClass}
                      maxLength={20}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
                    <CreditCard size={21} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Payment Method
                    </h2>
                    <p className="text-xs text-gray-500">
                      Select how you want to pay.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
                      paymentMethod === "cod"
                        ? "border-[#16852B] bg-green-50 ring-1 ring-[#16852B]"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#16852B] shadow-sm">
                      <Banknote size={23} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Cash on Delivery
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Pay when your order arrives.
                      </p>
                    </div>
                    <span
                      className={`ml-auto h-4 w-4 shrink-0 rounded-full border-2 ${
                        paymentMethod === "cod"
                          ? "border-[#16852B] bg-[#16852B] ring-2 ring-white"
                          : "border-gray-300"
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("sslcommerz")}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
                      paymentMethod === "sslcommerz"
                        ? "border-[#16852B] bg-green-50 ring-1 ring-[#16852B]"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#16852B] shadow-sm">
                      <CreditCard size={22} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Online Payment
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Pay securely with SSLCommerz.
                      </p>
                    </div>
                    <span
                      className={`ml-auto h-4 w-4 shrink-0 rounded-full border-2 ${
                        paymentMethod === "sslcommerz"
                          ? "border-[#16852B] bg-[#16852B] ring-2 ring-white"
                          : "border-gray-300"
                      }`}
                    />
                  </button>
                </div>

                {paymentMethod === "sslcommerz" && (
                  <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    Online payment requires the SSLCommerz payment gateway
                    integration. Selecting this option alone does not process
                    a payment.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-4 text-lg font-bold text-gray-900">
                  Order Note
                </h2>
                <textarea
                  name="note"
                  value={formData.note}
                  onChange={handleChange}
                  placeholder="Any special delivery instructions? (Optional)"
                  rows={3}
                  maxLength={500}
                  className={`${inputClass} resize-none`}
                />
              </section>
            </div>

            <aside className="lg:col-span-1">
              <div className="sticky top-6 space-y-5">
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="mb-5 text-lg font-bold text-gray-900">
                    Order Summary
                  </h2>

                  <div className="mb-5 max-h-64 space-y-4 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-gray-300">
                              <ShoppingBag size={20} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold text-gray-800">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.quantity} × ৳{item.price.toLocaleString()}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-bold text-gray-900">
                          ৳{(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 border-t border-dashed border-gray-200 pt-4 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-gray-900">
                        ৳{subtotal.toLocaleString()}
                      </span>
                    </div>

                    {totalSavings > 0 && (
                      <div className="flex justify-between text-green-700">
                        <span>Product Savings</span>
                        <span className="font-semibold">
                          -৳{totalSavings.toLocaleString()}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center gap-2">
                        <Truck size={15} />
                        Delivery Charge
                      </span>
                      <span className="font-semibold text-gray-900">
                        {deliveryLoading
                          ? "Checking..."
                          : hasPreviousOrder === null
                            ? "Unavailable"
                            : deliveryCharge === 0
                              ? "FREE"
                              : `৳${deliveryCharge}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-xs font-medium text-green-800">
                      <PackageCheck size={17} className="shrink-0" />
                      {hasPreviousOrder === false
                        ? "Your first delivery is free!"
                        : hasPreviousOrder === true
                          ? "Standard delivery charge: ৳60"
                          : "Verifying your delivery eligibility..."}
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="font-bold text-gray-900">
                        Total Amount
                      </span>
                      <span className="text-2xl font-extrabold text-[#16852B]">
                        ৳{total.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      loading ||
                      items.length === 0 ||
                      deliveryLoading ||
                      hasPreviousOrder === null
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#116D23] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        Placing Order...
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={19} />
                        Place Order
                      </>
                    )}
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-gray-400">
                    <ShieldCheck size={15} />
                    Secure checkout
                  </div>
                </section>

                <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                  <div className="flex gap-3">
                    <Truck size={21} className="shrink-0 text-[#16852B]" />
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        Freshness Guaranteed
                      </p>
                      <p className="mt-1 text-xs leading-5 text-gray-600">
                        We carefully prepare and deliver your groceries fresh
                        to your doorstep.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
