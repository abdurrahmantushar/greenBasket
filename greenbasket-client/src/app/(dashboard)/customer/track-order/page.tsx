"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  PackageCheck,
  Search,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { orderService, type Order } from "@/services/order.service";
import { useSession } from "@/lib/auth-client";

const steps = [
  {
    title: "Order Confirmed",
    description: "Your order has been received successfully.",
    statuses: ["confirmed"],
    icon: CheckCircle2,
  },
  {
    title: "Preparing Order",
    description: "Your groceries are being prepared by the store.",
    statuses: ["processing", "ready_for_delivery"],
    icon: Package,
  },
  {
    title: "Out for Delivery",
    description: "Your order is on its way to your doorstep.",
    statuses: ["out_for_delivery"],
    icon: Truck,
  },
  {
    title: "Delivered",
    description: "Your order has been delivered successfully.",
    statuses: ["delivered"],
    icon: PackageCheck,
  },
];

const statusLabels: Record<string, string> = {
  pending: "Pending Confirmation",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for Delivery",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const getPaymentMethod = (method: string) =>
  method === "cod" ? "Cash on Delivery" : "SSLCommerz";

function TrackOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { data: session, isPending } = useSession();

  const [searchId, setSearchId] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isCustomer = session?.user?.role === "customer";

  const fetchOrder = useCallback(async (id: string) => {
    const value = id.trim();

    if (!value) {
      setError("Please enter your Order ID.");
      setOrder(null);
      setSearched(false);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setOrder(null);
      setSearchId(value);
      setSearched(true);

      const response = await orderService.getOrderById(value);

      setOrder(response);
    } catch (err) {
      setOrder(null);
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't find this order. Please check your Order ID.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session || !isCustomer) {
      router.replace("/");
    }
  }, [session, isPending, isCustomer, router]);

  useEffect(() => {
    if (isPending || !isCustomer || !orderId) return;

    setSearchId(orderId);
    void fetchOrder(orderId);
  }, [orderId, fetchOrder, isPending, isCustomer]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPending || !isCustomer) return;

    void fetchOrder(searchId);
  };

  const currentStatus = order?.orderStatus;
  const currentStep =
    currentStatus === "pending"
      ? -1
      : steps.findIndex((step) =>
          step.statuses.includes(currentStatus || ""),
        );

  const progress =
    currentStep >= 0
      ? (currentStep / (steps.length - 1)) * 100
      : 0;

  const isCancelled = currentStatus === "cancelled";
  const isPendingOrder = currentStatus === "pending";

  const deliveryAddress = order?.deliveryAddress;
  const storeName =
    typeof order?.storeId === "object"
      ? order.storeId.name
      : "GreenBasket Store";

  if (isPending || !session || !isCustomer) {
    return null;
  }
  return (
    <div className="space-y-7 pb-8">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/customer" className="hover:text-[#16852B]">
            Dashboard
          </Link>
          <span>/</span>
          <span className="font-medium text-[#16852B]">
            Track Order
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Track Your Order
        </h1>
        <p className="text-sm text-gray-500">
          Enter your order ID and stay updated on your grocery delivery.
        </p>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F5F24] via-[#16852B] to-[#239B3C] p-6 text-white shadow-lg shadow-green-900/10 sm:p-9"
      >
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-52 w-52 rounded-full bg-white/5" />

        <div className="relative mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
            <Truck size={29} />
          </div>

          <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
            Where Is Your Order?
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-green-100">
            Track your order and see the latest delivery updates.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-7 flex flex-col gap-3 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
              <Search size={21} className="shrink-0 text-gray-400" />

              <input
                value={searchId}
                onChange={(event) => {
                  setSearchId(event.target.value);
                  setError("");
                }}
                placeholder="Enter Order ID"
                className="h-12 w-full min-w-0 bg-transparent text-sm font-medium text-gray-900 outline-none placeholder:text-gray-400"
              />

              {searchId && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchId("");
                    setOrder(null);
                    setSearched(false);
                    setError("");
                  }}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <XCircle size={18} />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#16852B] px-7 text-sm font-bold text-white transition hover:bg-[#0F5F24] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search size={17} />
              {loading ? "Tracking..." : "Track Order"}
            </button>
          </form>

          <p className="mt-4 text-xs text-green-100">
            Your Order ID is available in your order confirmation details.
          </p>
        </div>
      </motion.section>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
        >
          <XCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Order Not Found</p>
            <p className="mt-1 text-xs leading-5">{error}</p>
          </div>
        </motion.div>
      )}

      {loading && (
        <div className="rounded-2xl border border-gray-100 bg-white px-5 py-12 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-[#16852B]" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Fetching your order details...
          </p>
        </div>
      )}

      <AnimatePresence mode="wait">
        {order && searched && !loading && (
          <motion.div
            key={order._id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Order Details
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      isCancelled
                        ? "bg-red-50 text-red-600"
                        : "bg-green-50 text-[#16852B]"
                    }`}
                  >
                    {statusLabels[currentStatus || ""] || currentStatus}
                  </span>
                </div>

                <h2 className="mt-2 text-xl font-bold text-gray-900">
                  #{order.orderNumber}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Placed on {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="rounded-xl bg-green-50 px-5 py-3">
                <p className="text-xs text-gray-500">
                  {isPending || isCancelled ? "Delivery Status" : "Order Status"}
                </p>
                <p
                  className={`mt-1 text-sm font-bold ${
                    isCancelled ? "text-red-600" : "text-[#16852B]"
                  }`}
                >
                  {isCancelled
                    ? "Delivery Cancelled"
                    : isPending
                      ? "Waiting for Confirmation"
                      : statusLabels[currentStatus || ""]}
                </p>
              </div>
            </div>

            {isCancelled ? (
              <div className="flex items-center gap-4 rounded-2xl border border-red-100 bg-red-50 p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-red-500">
                  <XCircle size={25} />
                </div>

                <div>
                  <h3 className="font-bold text-red-700">
                    Order Cancelled
                  </h3>
                  <p className="mt-1 text-sm text-red-600">
                    This order has been cancelled. Please contact support if
                    you need assistance.
                  </p>
                </div>
              </div>
            ) : (
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Delivery Progress
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                      Follow your order from store to doorstep.
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-[#16852B]">
                    {isPending ? "Awaiting Confirmation" : `${Math.round(progress)}% Complete`}
                  </span>
                </div>

                <div className="relative mt-10">
                  <div className="absolute left-[8%] right-[8%] top-5 h-1 rounded-full bg-gray-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full rounded-full bg-[#16852B]"
                    />
                  </div>

                  <div className="relative flex justify-between">
                    {steps.map((step, index) => {
                      const Icon = step.icon;
                      const completed = index <= currentStep;

                      return (
                        <div
                          key={step.title}
                          className="flex w-16 flex-col items-center sm:w-24"
                        >
                          <div
                            className={`z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white sm:h-12 sm:w-12 ${
                              completed
                                ? "bg-[#16852B] text-white shadow-md shadow-green-100"
                                : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            {index < currentStep ? (
                              <Check size={19} />
                            ) : (
                              <Icon size={19} />
                            )}
                          </div>

                          <span
                            className={`mt-3 text-center text-[10px] font-semibold leading-4 sm:text-xs ${
                              completed ? "text-[#16852B]" : "text-gray-400"
                            }`}
                          >
                            {step.title}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-9 space-y-5 border-t border-gray-100 pt-6">
                  {steps.map((step, index) => {
                    const Icon = step.icon;
                    const completed = index <= currentStep;
                    const active = index === currentStep;

                    return (
                      <div key={step.title} className="flex gap-4">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            completed
                              ? "bg-green-50 text-[#16852B]"
                              : "bg-gray-50 text-gray-400"
                          }`}
                        >
                          <Icon size={19} />
                        </div>

                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-sm font-bold ${
                                completed ? "text-gray-900" : "text-gray-400"
                              }`}
                            >
                              {step.title}
                            </h3>

                            {active && (
                              <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-[#16852B]">
                                Current Status
                              </span>
                            )}

                            {index < currentStep && (
                              <CheckCircle2
                                size={15}
                                className="text-[#16852B]"
                              />
                            )}
                          </div>

                          <p className="mt-1 text-xs text-gray-500">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Delivery Address
                    </h2>
                    <p className="text-xs text-gray-500">
                      Your delivery destination
                    </p>
                  </div>
                </div>

                <p className="text-sm font-bold text-gray-900">
                  {deliveryAddress?.name}
                </p>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {deliveryAddress?.address}
                  {deliveryAddress?.city
                    ? `, ${deliveryAddress.city}`
                    : ""}
                  {deliveryAddress?.postalCode
                    ? ` - ${deliveryAddress.postalCode}`
                    : ""}
                </p>

                <p className="mt-3 text-sm font-medium text-gray-700">
                  {deliveryAddress?.phone}
                </p>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
                    <ShoppingBag size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Order Summary
                    </h2>
                    <p className="text-xs text-gray-500">
                      {order.items.length} different products
                    </p>
                  </div>
                </div>

                <div className="mb-4 rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600">
                  Store: {storeName}
                </div>

                <div className="space-y-3">
                  {order.items.map((item, index) => (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="min-w-0 text-gray-600">
                        {item.name}{" "}
                        <span className="text-gray-400">
                          × {item.quantity}
                        </span>
                      </span>

                      <span className="shrink-0 font-semibold text-gray-900">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}

                  <div className="border-t border-dashed border-gray-200 pt-3">
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Subtotal</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>

                    {order.discount > 0 && (
                      <div className="mt-2 flex justify-between text-sm text-green-600">
                        <span>Discount</span>
                        <span>-{formatPrice(order.discount)}</span>
                      </div>
                    )}

                    <div className="mt-2 flex justify-between text-sm text-gray-500">
                      <span>Delivery Fee</span>
                      <span>{formatPrice(order.deliveryCharge)}</span>
                    </div>

                    <div className="mt-4 flex justify-between gap-3">
                      <span className="font-bold text-gray-900">
                        Total Amount
                      </span>

                      <span className="text-lg font-bold text-[#16852B]">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-green-50 p-3 text-xs font-semibold text-[#16852B]">
                  Payment: {getPaymentMethod(order.paymentMethod)}
                  <span className="mt-1 block">
                    Payment Status: {order.paymentStatus}
                  </span>
                </div>

                {order.note && (
                  <div className="mt-3 rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                    <span className="font-semibold">Order Note:</span>{" "}
                    {order.note}
                  </div>
                )}
              </section>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!order && !error && !loading && (
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-12 text-center"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-[#16852B]">
            <Package size={30} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-gray-900">
            Ready to Track Your Order?
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Enter your order ID in the search box above to see your delivery
            progress and order details.
          </p>

          <Link
            href="/customer/orders"
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#16852B] hover:gap-3"
          >
            View My Orders
            <ArrowRight size={17} />
          </Link>
        </motion.section>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-64 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-[#16852B]" />
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
