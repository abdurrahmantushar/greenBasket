"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  Package,
  Search,
  ShoppingBag,
  Truck,
  XCircle,
  MapPin,
  CreditCard,
  X,
  Ban,
} from "lucide-react";
import { toast } from "sonner";

import {
  orderService,
  type Order,
  type OrderStatus,
} from "@/services/order.service";
import { useSession } from "@/lib/auth-client";

type DisplayStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

const filters = [
  "All Orders",
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

type OrderFilter = (typeof filters)[number];

function formatPrice(price: number) {
  return `৳${Number(price || 0).toLocaleString("en-BD")}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getDisplayStatus(status: OrderStatus): DisplayStatus {
  switch (status) {
    case "pending":
      return "Pending";
    case "confirmed":
    case "processing":
      return "Processing";
    case "ready_for_delivery":
    case "out_for_delivery":
      return "Shipped";
    case "delivered":
      return "Delivered";
    case "cancelled":
      return "Cancelled";
  }
}

function StatusBadge({ status }: { status: DisplayStatus }) {
  const styles: Record<DisplayStatus, string> = {
    Pending: "bg-orange-50 text-orange-700 ring-orange-200",
    Processing: "bg-amber-50 text-amber-700 ring-amber-200",
    Shipped: "bg-blue-50 text-blue-700 ring-blue-200",
    Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  };

  const dots: Record<DisplayStatus, string> = {
    Pending: "bg-orange-500",
    Processing: "bg-amber-500",
    Shipped: "bg-blue-500",
    Delivered: "bg-emerald-500",
    Cancelled: "bg-rose-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 ring-inset ${styles[status]}`}
    >
      <span className={`size-1.5 rounded-full ${dots[status]}`} />
      {status}
    </span>
  );
}

function getPaymentMethod(method: Order["paymentMethod"]) {
  return method === "cod" ? "Cash on Delivery" : "Online Payment";
}

function getPaymentStatus(status: Order["paymentStatus"]) {
  const labels: Record<Order["paymentStatus"], string> = {
    pending: "Pending",
    paid: "Paid",
    failed: "Failed",
    refunded: "Refunded",
  };

  return labels[status];
}

function getOrderAddress(order: Order) {
  const address = order.deliveryAddress;

  return [
    address.address,
    address.city,
    address.postalCode,
  ]
    .filter(Boolean)
    .join(", ");
}

function getStoreName(order: Order) {
  return typeof order.storeId === "object"
    ? order.storeId.name
    : "GreenBasket Store";
}

export default function CustomerOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isCustomer = session?.user?.role === "customer";

  const [orders, setOrders] = useState<Order[]>([]);
  const [activeFilter, setActiveFilter] =
    useState<OrderFilter>("All Orders");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const fetchOrders = useCallback(
    async (showLoader = true) => {
      if (isPending || !isCustomer) return;

      try {
        if (showLoader) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const result = await orderService.getMyOrders({
          page,
          limit: 50,
        });

        setOrders(result.orders);
        setTotalPages(result.pagination.totalPages || 1);
        setTotalOrders(result.pagination.total || 0);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load orders",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, isPending, isCustomer],
  );

  useEffect(() => {
    if (isPending) return;

    if (!session || !isCustomer) {
      router.replace("/");
      return;
    }

    void fetchOrders();
  }, [session, isPending, isCustomer, router, fetchOrders]);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orders.filter((order) => {
      const displayStatus = getDisplayStatus(order.orderStatus);

      const matchesFilter =
        activeFilter === "All Orders" ||
        displayStatus === activeFilter;

      const matchesSearch =
        order.orderNumber.toLowerCase().includes(normalizedSearch) ||
        order.items.some((product) =>
          product.name.toLowerCase().includes(normalizedSearch),
        );

      return matchesFilter && matchesSearch;
    });
  }, [orders, activeFilter, search]);

  const stats = useMemo(
    () => [
      {
        label: "Total Orders",
        value: totalOrders.toString().padStart(2, "0"),
        icon: ShoppingBag,
        color: "bg-green-50 text-[#16852B]",
      },
      {
        label: "Processing",
        value: orders
          .filter((order) =>
            ["confirmed", "processing"].includes(order.orderStatus),
          )
          .length.toString()
          .padStart(2, "0"),
        icon: Clock3,
        color: "bg-amber-50 text-amber-600",
      },
      {
        label: "Shipped",
        value: orders
          .filter((order) =>
            ["ready_for_delivery", "out_for_delivery"].includes(
              order.orderStatus,
            ),
          )
          .length.toString()
          .padStart(2, "0"),
        icon: Truck,
        color: "bg-blue-50 text-blue-600",
      },
      {
        label: "Delivered",
        value: orders
          .filter((order) => order.orderStatus === "delivered")
          .length.toString()
          .padStart(2, "0"),
        icon: Package,
        color: "bg-emerald-50 text-emerald-600",
      },
    ],
    [orders, totalOrders],
  );

  const handleCancelOrder = async (order: Order) => {
    if (!isCustomer) return;

    if (order.orderStatus !== "pending") {
      toast.error("Only pending orders can be cancelled here.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.orderNumber}?`,
    );

    if (!confirmed) return;

    try {
      setCancellingId(order._id);

      await orderService.cancelOrder(order._id);

      if (selectedOrder?._id === order._id) {
        setSelectedOrder(null);
      }

      toast.success("Order cancelled successfully");
      await fetchOrders(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to cancel order",
      );
    } finally {
      setCancellingId(null);
    }
  };

  const getFilterCount = (filter: OrderFilter) => {
    if (filter === "All Orders") return totalOrders;

    return orders.filter(
      (order) => getDisplayStatus(order.orderStatus) === filter,
    ).length;
  };

  if (isPending || !session || !isCustomer) {
    return null;
  }
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400">
            <span>Customer</span>
            <ChevronRight size={13} />
            <span className="text-[#16852B]">My Orders</span>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Orders
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View and manage all your grocery orders in one place.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#0F5F24]"
        >
          <ShoppingBag size={17} />
          Continue Shopping
          <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07 }}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500 sm:text-sm">
                  {stat.label}
                </span>

                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={19} />
                </span>
              </div>

              <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                {stat.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Order History
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                You have {totalOrders} orders in your history.
                {refreshing && " Updating..."}
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order or product..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs outline-none transition focus:border-[#16852B] focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  activeFilter === filter
                    ? "bg-[#16852B] text-white shadow-md shadow-green-900/10"
                    : "bg-slate-50 text-slate-500 hover:bg-green-50 hover:text-[#16852B]"
                }`}
              >
                {filter}
                <span className="ml-1.5 opacity-75">
                  {getFilterCount(filter)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="size-9 animate-spin rounded-full border-4 border-green-100 border-t-[#16852B]" />
            </div>
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order, index) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 transition hover:bg-slate-50/60 sm:p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-extrabold text-slate-900">
                        {order.orderNumber}
                      </h4>

                      <StatusBadge
                        status={getDisplayStatus(order.orderStatus)}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        {formatDate(order.createdAt)}
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <Package size={13} />
                        {order.items.reduce(
                          (total, item) => total + item.quantity,
                          0,
                        )}{" "}
                        items
                      </span>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Order Total
                    </p>

                    <p className="mt-0.5 text-lg font-extrabold text-[#16852B]">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {order.items.slice(0, 3).map((product, productIndex) => (
                    <div
                      key={`${product.productId}-${productIndex}`}
                      className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white p-2"
                    >
                      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="48px"
                            className="object-contain p-1"
                          />
                        ) : (
                          <Package size={20} className="text-slate-300" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="max-w-32 truncate text-[11px] font-bold text-slate-700">
                          {product.name}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          Qty: {product.quantity}
                        </p>
                      </div>
                    </div>
                  ))}

                  {order.items.length > 3 && (
                    <span className="text-xs font-semibold text-slate-400">
                      +{order.items.length - 3} more
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-slate-400">
                      Payment:{" "}
                      <span className="font-bold text-slate-600">
                        {getPaymentMethod(order.paymentMethod)}
                      </span>
                    </p>

                    <p className="text-[11px] font-medium text-slate-400">
                      Payment Status:{" "}
                      <span
                        className={`font-bold ${
                          order.paymentStatus === "paid"
                            ? "text-emerald-600"
                            : order.paymentStatus === "failed"
                              ? "text-rose-500"
                              : "text-slate-600"
                        }`}
                      >
                        {getPaymentStatus(order.paymentStatus)}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {order.orderStatus === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(order)}
                        disabled={cancellingId === order._id}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11px] font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                      >
                        <Ban size={14} />
                        {cancellingId === order._id
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </button>
                    )}

                    {order.orderStatus !== "cancelled" && (
                      <Link
                        href={`/customer/track-order?orderId=${order._id}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#16852B]/20 bg-green-50 px-3.5 py-2.5 text-[11px] font-bold text-[#16852B] transition hover:bg-green-100"
                      >
                        <Truck size={14} />
                        Track Order
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#16852B]"
                    >
                      View Details
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-green-50 text-[#16852B]">
                <ShoppingBag size={28} />
              </div>

              <h3 className="mt-4 text-base font-extrabold text-slate-900">
                No orders found
              </h3>

              <p className="mt-1 max-w-xs text-xs leading-6 text-slate-500">
                We could not find any orders matching your search or selected
                filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All Orders");
                }}
                className="mt-4 text-xs font-bold text-[#16852B] hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-4 sm:px-5">
            <p className="text-xs font-medium text-slate-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || refreshing}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition hover:border-[#16852B] hover:text-[#16852B] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages || refreshing}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition hover:border-[#16852B] hover:text-[#16852B] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Order Details
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {selectedOrder.orderNumber}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Close order details"
                  className="rounded-xl bg-slate-100 p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-500"
                >
                  <XCircle size={20} />
                </button>
              </div>

              <div className="space-y-5 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">Order Status</p>

                    <div className="mt-2">
                      <StatusBadge
                        status={getDisplayStatus(selectedOrder.orderStatus)}
                      />
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-400">Order Total</p>

                    <p className="mt-1 text-xl font-extrabold text-[#16852B]">
                      {formatPrice(selectedOrder.totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <MapPin size={15} className="text-[#16852B]" />
                    Delivery Information
                  </p>

                  <p className="mt-3 text-xs font-semibold text-slate-700">
                    {selectedOrder.deliveryAddress.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {selectedOrder.deliveryAddress.phone}
                  </p>

                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    {getOrderAddress(selectedOrder)}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50/70 p-4">
                  <p className="text-xs font-bold text-slate-800">
                    Store Information
                  </p>

                  <p className="mt-2 text-xs font-semibold text-slate-600">
                    {getStoreName(selectedOrder)}
                  </p>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-extrabold text-slate-900">
                    Ordered Products
                  </h4>

                  <div className="space-y-3">
                    {selectedOrder.items.map((product, index) => (
                      <div
                        key={`${product.productId}-${index}`}
                        className="flex items-center gap-3"
                      >
                        <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="56px"
                              className="object-contain p-1"
                            />
                          ) : (
                            <Package
                              size={22}
                              className="text-slate-300"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-slate-800">
                            {product.name}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {formatPrice(product.price)} × {product.quantity}
                          </p>
                        </div>

                        <p className="text-xs font-extrabold text-slate-800">
                          {formatPrice(product.price * product.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-slate-500">
                    <span>Delivery Charge</span>
                    <span>
                      {formatPrice(selectedOrder.deliveryCharge)}
                    </span>
                  </div>

                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between font-semibold text-emerald-600">
                      <span>Discount</span>
                      <span>
                        -{formatPrice(selectedOrder.discount)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-extrabold text-slate-900">
                    <span>Total</span>
                    <span className="text-[#16852B]">
                      {formatPrice(selectedOrder.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs font-bold text-slate-500">
                      Payment Method
                    </p>
                    <p className="mt-1 text-xs text-slate-700">
                      {getPaymentMethod(selectedOrder.paymentMethod)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="flex items-center justify-end gap-1 text-xs font-bold text-slate-500">
                      <CreditCard size={13} />
                      Payment Status
                    </p>
                    <p
                      className={`mt-1 text-xs font-bold ${
                        selectedOrder.paymentStatus === "paid"
                          ? "text-emerald-600"
                          : selectedOrder.paymentStatus === "failed"
                            ? "text-rose-500"
                            : "text-slate-700"
                      }`}
                    >
                      {getPaymentStatus(selectedOrder.paymentStatus)}
                    </p>
                  </div>
                </div>

                {selectedOrder.note && (
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold text-slate-700">
                      Order Note
                    </p>
                    <p className="mt-2 text-xs leading-6 text-slate-500">
                      {selectedOrder.note}
                    </p>
                  </div>
                )}

                {selectedOrder.orderStatus === "pending" && (
                  <button
                    type="button"
                    onClick={() => handleCancelOrder(selectedOrder)}
                    disabled={cancellingId === selectedOrder._id}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-3 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    <Ban size={15} />
                    {cancellingId === selectedOrder._id
                      ? "Cancelling..."
                      : "Cancel This Order"}
                  </button>
                )}

                {selectedOrder.orderStatus !== "cancelled" && (
                  <Link
                    href={`/customer/track-order?orderId=${selectedOrder._id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16852B] py-3 text-xs font-bold text-white transition hover:bg-[#0F5F24]"
                  >
                    Track This Order
                    <ArrowRight size={15} />
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
