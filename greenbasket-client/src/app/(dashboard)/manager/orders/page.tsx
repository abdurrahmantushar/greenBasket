"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  History,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Store,
  X,
  XCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSession } from "@/lib/auth-client";
import {
  orderService,
  type Order,
  type OrderStatus,
} from "@/services/order.service";

const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "ready_for_delivery", label: "Ready for delivery" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const allowedTransitions: Record<
  OrderStatus,
  Exclude<OrderStatus, "pending" | "cancelled">[]
> = {
  pending: ["confirmed"],
  confirmed: ["processing"],
  processing: ["ready_for_delivery"],
  ready_for_delivery: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

const cancellableStatuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
];

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  processing: "bg-indigo-50 text-indigo-700 border-indigo-200",
  ready_for_delivery: "bg-purple-50 text-purple-700 border-purple-200",
  out_for_delivery: "bg-cyan-50 text-cyan-700 border-cyan-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const getStatusLabel = (status: OrderStatus) =>
  statusOptions.find((item) => item.value === status)?.label ?? status;

const formatCurrency = (amount: number) =>
  `৳${amount.toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatDateTime = (date: string) =>
  new Date(date).toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const getStoreName = (order: Order) =>
  typeof order.storeId === "string"
    ? "Store"
    : order.storeId.name;

export default function ManagerOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isManager = session?.user?.role === "manager";

  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchOrders = useCallback(
    async (showRefresh = false) => {
      if (isPending || !isManager) return;

      try {
        setError("");

        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const result = await orderService.getOrders({
          status: statusFilter === "all" ? undefined : statusFilter,
          page,
          limit: 10,
        });

        setOrders(result.orders);
        setTotalPages(Math.max(1, result.pagination.totalPages));
        setTotalOrders(result.pagination.total);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load orders. Please try again.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, statusFilter, isPending, isManager],
  );

  useEffect(() => {
    if (isPending) return;

    if (!session || !isManager) {
      router.replace("/");
      return;
    }

    void fetchOrders();
  }, [session, isPending, isManager, router, fetchOrders]);

  const handleFilterChange = (value: OrderStatus | "all") => {
    if (!isManager) return;

    setStatusFilter(value);
    setPage(1);
    setSelectedOrder(null);
  };

  const handleStatusUpdate = async (
    order: Order,
    newStatus: Exclude<OrderStatus, "pending" | "cancelled">,
  ) => {
    if (!isManager) return;

    try {
      setUpdatingId(order._id);
      setError("");
      setSuccess("");

      const updatedOrder = await orderService.updateOrderStatus(
        order._id,
        newStatus,
      );

      setOrders((current) =>
        current.map((item) =>
          item._id === updatedOrder._id ? updatedOrder : item,
        ),
      );

      setSelectedOrder((current) =>
        current?._id === updatedOrder._id ? updatedOrder : current,
      );

      setSuccess(
        `Order ${updatedOrder.orderNumber} updated to ${getStatusLabel(newStatus)}.`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update order status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancelOrder = async (order: Order) => {
    if (!isManager) return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.orderNumber}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setUpdatingId(order._id);
      setError("");
      setSuccess("");

      const updatedOrder = await orderService.cancelOrder(order._id);

      setOrders((current) =>
        current.map((item) =>
          item._id === updatedOrder._id ? updatedOrder : item,
        ),
      );

      setSelectedOrder((current) =>
        current?._id === updatedOrder._id ? updatedOrder : current,
      );

      setSuccess(`Order ${updatedOrder.orderNumber} has been cancelled.`);

      await fetchOrders(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to cancel order.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openOrderDetails = async (order: Order) => {
    if (!isManager) return;

    setSelectedOrder(order);

    try {
      const details = await orderService.getOrderById(order._id);
      setSelectedOrder(details);
    } catch {
      setSelectedOrder(order);
    }
  };

  const canCancelOrder =
    selectedOrder !== null &&
    cancellableStatuses.includes(selectedOrder.orderStatus) &&
    selectedOrder.paymentStatus !== "paid";

  const statusHistory = [...(selectedOrder?.statusHistory ?? [])].sort(
    (a, b) =>
      new Date(a.timestamp).getTime() -
      new Date(b.timestamp).getTime(),
  );

  if (isPending || !session || !isManager) return null;


  return (
    <main className="min-h-screen space-y-6 bg-[#F7FAF5] p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#16852B]">
            Store Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Manage Orders
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            View and manage orders received in your store.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchOrders(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#16852B] hover:text-[#16852B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Orders
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {totalOrders.toLocaleString("en-BD")}
              </p>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-[#16852B]">
              <Package size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Current Page
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {page}{" "}
                <span className="text-lg font-medium text-slate-400">
                  / {totalPages}
                </span>
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <CalendarDays size={24} />
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Orders List
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your store orders and update their status.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label
              htmlFor="order-status-filter"
              className="text-sm font-medium text-slate-600"
            >
              Filter:
            </label>
            <select
              id="order-status-filter"
              value={statusFilter}
              onChange={(event) =>
                handleFilterChange(
                  event.target.value as OrderStatus | "all",
                )
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-[#16852B]/10"
            >
              <option value="all">All Orders</option>
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mx-5 mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-[#16852B]" />
            <p className="text-sm text-slate-500">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-green-50 p-5 text-[#16852B]">
              <Package size={36} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-800">
              No orders found
            </h3>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {statusFilter === "all"
                ? "There are no orders available in your store yet."
                : `There are no ${getStatusLabel(statusFilter).toLowerCase()} orders.`}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Store</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {orders.map((order, index) => (
                    <motion.tr
                      key={order._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="transition hover:bg-green-50/40"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.items.length}{" "}
                          {order.items.length === 1 ? "item" : "items"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[150px] truncate text-sm font-medium text-slate-700">
                          {order.deliveryAddress.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.deliveryAddress.phone}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Store size={15} className="text-slate-400" />
                          {getStoreName(order)}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-slate-800">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium uppercase text-slate-700">
                          {order.paymentMethod}
                        </p>
                        <p
                          className={`mt-1 text-xs font-medium ${
                            order.paymentStatus === "paid"
                              ? "text-green-600"
                              : order.paymentStatus === "failed"
                                ? "text-red-600"
                                : "text-amber-600"
                          }`}
                        >
                          {order.paymentStatus}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[order.orderStatus]}`}
                        >
                          {getStatusLabel(order.orderStatus)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => void openOrderDetails(order)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#16852B] hover:bg-green-50 hover:text-[#16852B]"
                        >
                          <Eye size={15} />
                          Details
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {(page - 1) * 10 + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-700">
                  {Math.min(page * 10, totalOrders)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {totalOrders}
                </span>{" "}
                orders
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-[#16852B] hover:text-[#16852B] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="min-w-20 text-center text-sm font-semibold text-slate-700">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-[#16852B] hover:text-[#16852B] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedOrder(null)}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Order Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedOrder.orderNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 rounded-xl bg-[#F7FAF5] p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Order Status
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[selectedOrder.orderStatus]}`}
                  >
                    {getStatusLabel(selectedOrder.orderStatus)}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Order Date
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-bold text-slate-900">
                  Ordered Products
                </h3>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-100">
                  {selectedOrder.items.map((item, index) => (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex items-center gap-3 p-3 sm:gap-4"
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package
                            size={22}
                            className="text-slate-300"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.quantity} × {formatCurrency(item.price)} /{" "}
                          {item.unit}
                        </p>
                        {item.discount > 0 && (
                          <p className="mt-1 text-xs font-medium text-green-600">
                            {item.discount}% discount
                          </p>
                        )}
                      </div>

                      <p className="whitespace-nowrap text-sm font-bold text-slate-800">
                        {formatCurrency(
                          item.price *
                            item.quantity *
                            (1 - item.discount / 100),
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 p-4">
                  <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                    <MapPin size={17} className="text-[#16852B]" />
                    Delivery Address
                  </h3>
                  <p className="text-sm font-semibold text-slate-800">
                    {selectedOrder.deliveryAddress.name}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {selectedOrder.deliveryAddress.address}
                    <br />
                    {selectedOrder.deliveryAddress.city}
                    {selectedOrder.deliveryAddress.postalCode
                      ? ` - ${selectedOrder.deliveryAddress.postalCode}`
                      : ""}
                  </p>
                  <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                    <Phone size={15} />
                    {selectedOrder.deliveryAddress.phone}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 p-4">
                  <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                    <CreditCard size={17} className="text-[#16852B]" />
                    Payment Information
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Method</span>
                      <span className="font-semibold uppercase text-slate-800">
                        {selectedOrder.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Payment status</span>
                      <span className="font-semibold capitalize text-slate-800">
                        {selectedOrder.paymentStatus}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Subtotal</span>
                      <span className="font-medium text-slate-800">
                        {formatCurrency(selectedOrder.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Discount</span>
                      <span className="font-medium text-green-600">
                        -{formatCurrency(selectedOrder.discount)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Delivery charge</span>
                      <span className="font-medium text-slate-800">
                        {formatCurrency(selectedOrder.deliveryCharge)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-slate-100 pt-3">
                      <span className="font-bold text-slate-800">Total</span>
                      <span className="text-base font-bold text-[#16852B]">
                        {formatCurrency(selectedOrder.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {selectedOrder.note && (
                <div className="rounded-xl border border-slate-100 p-4">
                  <h3 className="font-bold text-slate-900">Customer Note</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {selectedOrder.note}
                  </p>
                </div>
              )}

              <div className="border-t border-slate-100 pt-5">
                <h3 className="flex items-center gap-2 font-bold text-slate-900">
                  <History size={18} className="text-[#16852B]" />
                  Order Status History
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Track every update throughout the order process.
                </p>

                {statusHistory.length > 0 ? (
                  <div className="mt-5 space-y-0">
                    {statusHistory.map((history, index) => {
                      const isLatest = index === statusHistory.length - 1;

                      return (
                        <div
                          key={`${history.status}-${history.timestamp}-${index}`}
                          className="relative flex gap-4 pb-6 last:pb-0"
                        >
                          {index !== statusHistory.length - 1 && (
                            <div className="absolute left-[11px] top-6 h-full w-px bg-slate-200" />
                          )}

                          <div
                            className={`relative z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                              isLatest
                                ? "bg-[#16852B] text-white"
                                : "border-2 border-slate-300 bg-white text-slate-400"
                            }`}
                          >
                            <span className="h-2 w-2 rounded-full bg-current" />
                          </div>

                          <div className="min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[history.status]}`}
                              >
                                {getStatusLabel(history.status)}
                              </span>

                              {isLatest && (
                                <span className="text-xs font-semibold text-[#16852B]">
                                  Latest
                                </span>
                              )}
                            </div>

                            <p className="mt-2 text-xs text-slate-500">
                              Updated by{" "}
                              <span className="font-semibold capitalize text-slate-700">
                                {history.updatedByRole}
                              </span>
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {formatDateTime(history.timestamp)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                    No status history is available for this order.
                  </p>
                )}
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="font-bold text-slate-900">
                  Update Order Status
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Select the next available status for this order.
                </p>

                {allowedTransitions[selectedOrder.orderStatus].length > 0 ? (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <select
                      id="next-order-status"
                      defaultValue=""
                      disabled={updatingId === selectedOrder._id}
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#16852B] focus:ring-2 focus:ring-[#16852B]/10 disabled:opacity-60"
                    >
                      <option value="" disabled>
                        Select next status
                      </option>
                      {allowedTransitions[selectedOrder.orderStatus].map(
                        (status) => (
                          <option key={status} value={status}>
                            {getStatusLabel(status)}
                          </option>
                        ),
                      )}
                    </select>

                    <button
                      type="button"
                      disabled={updatingId === selectedOrder._id}
                      onClick={() => {
                        const select = document.getElementById(
                          "next-order-status",
                        ) as HTMLSelectElement | null;

                        const nextStatus = select?.value as
                          | Exclude<OrderStatus, "pending" | "cancelled">
                          | undefined;

                        if (
                          nextStatus &&
                          allowedTransitions[
                            selectedOrder.orderStatus
                          ].includes(nextStatus)
                        ) {
                          void handleStatusUpdate(
                            selectedOrder,
                            nextStatus,
                          );
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#116d22] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingId === selectedOrder._id ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          Updating...
                        </>
                      ) : (
                        "Update Status"
                      )}
                    </button>
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                    This order has reached its final status. No further
                    status updates are available.
                  </p>
                )}

                {canCancelOrder && (
                  <div className="mt-5 border-t border-slate-100 pt-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <h4 className="font-semibold text-slate-800">
                          Cancel this order
                        </h4>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          This order can be cancelled at its current stage.
                          Stock will be restored after successful cancellation.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleCancelOrder(selectedOrder)}
                        disabled={updatingId === selectedOrder._id}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {updatingId === selectedOrder._id ? (
                          <>
                            <RefreshCw size={16} className="animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <XCircle size={17} />
                            Cancel Order
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {selectedOrder.paymentStatus === "paid" &&
                  cancellableStatuses.includes(selectedOrder.orderStatus) && (
                    <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                      This order has been paid. It cannot be cancelled until
                      the payment has been refunded.
                    </p>
                  )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  );
}
