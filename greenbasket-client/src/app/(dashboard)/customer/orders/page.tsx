"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock3,
  Package,
  Search,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";

type OrderStatus =
  | "Delivered"
  | "Processing"
  | "Shipped"
  | "Cancelled";

type Order = {
  id: string;
  date: string;
  status: OrderStatus;
  total: number;
  items: number;
  payment: string;
  address: string;
  products: {
    name: string;
    image: string;
    quantity: number;
    price: number;
  }[];
};

const orders: Order[] = [
  {
    id: "GB-2026-1024",
    date: "December 20, 2026",
    status: "Delivered",
    total: 1250,
    items: 3,
    payment: "Cash on Delivery",
    address: "Agrabad, Chattogram",
    products: [
      {
        name: "Fresh Red Apples",
        image: "/images/products/apple.png",
        quantity: 2,
        price: 350,
      },
      {
        name: "Fresh Milk",
        image: "/images/products/milk.png",
        quantity: 1,
        price: 120,
      },
      {
        name: "Organic Bananas",
        image: "/images/products/banana.png",
        quantity: 2,
        price: 215,
      },
    ],
  },
  {
    id: "GB-2026-1023",
    date: "December 18, 2026",
    status: "Shipped",
    total: 890,
    items: 2,
    payment: "Online Payment",
    address: "GEC Circle, Chattogram",
    products: [
      {
        name: "Fresh Oranges",
        image: "/images/products/orange.png",
        quantity: 2,
        price: 280,
      },
      {
        name: "Fresh Carrots",
        image: "/images/products/carrot.png",
        quantity: 1,
        price: 330,
      },
    ],
  },
  {
    id: "GB-2026-1022",
    date: "December 17, 2026",
    status: "Processing",
    total: 1560,
    items: 4,
    payment: "Cash on Delivery",
    address: "Panchlaish, Chattogram",
    products: [
      {
        name: "Fresh Tomatoes",
        image: "/images/products/tomato.png",
        quantity: 3,
        price: 180,
      },
      {
        name: "Green Capsicum",
        image: "/images/products/capsicum.png",
        quantity: 2,
        price: 250,
      },
    ],
  },
  {
    id: "GB-2026-1021",
    date: "December 15, 2026",
    status: "Cancelled",
    total: 650,
    items: 2,
    payment: "Cash on Delivery",
    address: "Halishahar, Chattogram",
    products: [
      {
        name: "Fresh Potatoes",
        image: "/images/products/potato.png",
        quantity: 2,
        price: 65,
      },
      {
        name: "Red Onions",
        image: "/images/products/onion.png",
        quantity: 3,
        price: 110,
      },
    ],
  },
];

const filters = [
  "All Orders",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Processing: "bg-amber-50 text-amber-700 ring-amber-200",
    Shipped: "bg-blue-50 text-blue-700 ring-blue-200",
    Cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  };

  const dots: Record<OrderStatus, string> = {
    Delivered: "bg-emerald-500",
    Processing: "bg-amber-500",
    Shipped: "bg-blue-500",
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

export default function CustomerOrdersPage() {
  const [activeFilter, setActiveFilter] =
    useState<(typeof filters)[number]>("All Orders");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        activeFilter === "All Orders" || order.status === activeFilter;

      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.products.some((product) =>
          product.name.toLowerCase().includes(search.toLowerCase())
        );

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, search]);

  const stats = [
    {
      label: "Total Orders",
      value: orders.length.toString().padStart(2, "0"),
      icon: ShoppingBag,
      color: "bg-green-50 text-[#16852B]",
    },
    {
      label: "Processing",
      value: orders.filter((o) => o.status === "Processing").length.toString().padStart(2, "0"),
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Shipped",
      value: orders.filter((o) => o.status === "Shipped").length.toString().padStart(2, "0"),
      icon: Truck,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Delivered",
      value: orders.filter((o) => o.status === "Delivered").length.toString().padStart(2, "0"),
      icon: Package,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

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
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${stat.color}`}>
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
                You have {orders.length} orders in your history.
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
                  {filter === "All Orders"
                    ? orders.length
                    : orders.filter((o) => o.status === filter).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 transition hover:bg-slate-50/60 sm:p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-extrabold text-slate-900">
                        {order.id}
                      </h4>
                      <StatusBadge status={order.status} />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        {order.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Package size={13} />
                        {order.items} items
                      </span>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Order Total
                    </p>
                    <p className="mt-0.5 text-lg font-extrabold text-[#16852B]">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {order.products.slice(0, 3).map((product) => (
                    <div
                      key={product.name}
                      className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white p-2"
                    >
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-slate-50">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-contain p-1"
                        />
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
                </div>

                <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                  <p className="text-[11px] font-medium text-slate-400">
                    Payment:{" "}
                    <span className="font-bold text-slate-600">
                      {order.payment}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {order.status !== "Cancelled" && (
                      <Link
                        href="/customer/track-order"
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
                We could not find any orders matching your search or selected filter.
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
                    {selectedOrder.id}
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
                      <StatusBadge status={selectedOrder.status} />
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-400">Order Total</p>
                    <p className="mt-1 text-xl font-extrabold text-[#16852B]">
                      {formatPrice(selectedOrder.total)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-bold text-slate-800">
                    Delivery Information
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {selectedOrder.address}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedOrder.date}
                  </p>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-extrabold text-slate-900">
                    Ordered Products
                  </h4>

                  <div className="space-y-3">
                    {selectedOrder.products.map((product) => (
                      <div
                        key={product.name}
                        className="flex items-center gap-3"
                      >
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-slate-50">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="56px"
                            className="object-contain p-1"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-slate-800">
                            {product.name}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            Qty: {product.quantity}
                          </p>
                        </div>

                        <p className="text-xs font-extrabold text-slate-800">
                          {formatPrice(product.price * product.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-bold text-slate-500">
                    Payment Method
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {selectedOrder.payment}
                  </span>
                </div>

                {selectedOrder.status !== "Cancelled" && (
                  <Link
                    href="/customer/track-order"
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
