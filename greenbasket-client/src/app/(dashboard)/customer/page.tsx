
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Clock3,
  CheckCircle2,
  Heart,
  ArrowRight,
  Package,
  Truck,
  MapPin,
  ShoppingCart,
  UserRound,
  ChevronRight,
  CalendarDays,
  Wallet,
  RefreshCw,
  Loader2,
} from "lucide-react";
import {
  SectionCard,
  SectionLink,
  StatCard,
  StatusBadge,
  type StatItem,
} from "@/components/dashboard/dashboard-shared";
import {
  dashboardService,
  type CustomerDashboardData,
} from "@/services/dashboard.service";
import { wishlistService } from "@/services/wishlist.service";

const formatCurrency = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 0,
  })}`;

const quickActions = [
  {
    title: "Track Orders",
    description: "Check the status of your orders",
    href: "/customer/orders",
    icon: ShoppingCart,
  },
  {
    title: "Manage Account",
    description: "Update your profile and settings",
    href: "/customer/account",
    icon: UserRound,
  },
  {
    title: "Wishlist",
    description: "View your saved items",
    href: "/customer/wishlist",
    icon: Heart,
  },
  {
    title: "Explore Shop",
    description: "Discover fresh groceries",
    href: "/shop",
    icon: ShoppingBag,
  },
];

const orderOverviewConfig = [
  {
    title: "Processing",
    description: "Your order is being prepared",
    key: "processingOrders" as const,
    icon: Package,
    tone: "amber",
  },
  {
    title: "On the Way",
    description: "Orders out for delivery",
    key: "outForDeliveryOrders" as const,
    icon: Truck,
    tone: "blue",
  },
  {
    title: "Delivered",
    description: "Successfully completed",
    key: "completedOrders" as const,
    icon: CheckCircle2,
    tone: "green",
  },
];

export default function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [dashboard, setDashboard] = useState<CustomerDashboardData | null>(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const isCustomer = session?.user?.role === "customer";
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session || session.user.role !== "customer") {
      router.replace("/");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    setCurrentDate(
      new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "2-digit",
        year: "numeric",
      }).format(new Date()),
    );
  }, []);

  useEffect(() => {
    if (isPending || !isCustomer) return;

    let isMounted = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      const [dashboardResult, wishlistResult] = await Promise.allSettled([
        dashboardService.getCustomerDashboard(),
        wishlistService.getWishlist(),
      ]);

      if (!isMounted) return;

      if (dashboardResult.status === "fulfilled") {
        setDashboard(dashboardResult.value);
      } else {
        setError(
          dashboardResult.reason instanceof Error
            ? dashboardResult.reason.message
            : "Failed to load your dashboard.",
        );
      }

      if (wishlistResult.status === "fulfilled") {
        const wishlist = wishlistResult.value;
        setWishlistCount(
          Number(wishlist?.total ?? wishlist?.products?.length ?? 0),
        );
      } else {
        setWishlistCount(0);
      }

      setLoading(false);
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [refreshKey, isPending, isCustomer]);

  const user = session?.user;
  const userName = user?.name || "Customer";
  const firstName = userName.trim().split(/\s+/)[0];

  const stats: StatItem[] = dashboard
    ? [
        {
          title: "Total Orders",
          value: dashboard.stats.totalOrders.toLocaleString(),
          change: "Live",
          description: "All your purchases",
          icon: ShoppingBag,
          tone: "blue",
        },
        {
          title: "Pending Orders",
          value: dashboard.stats.pendingOrders.toLocaleString(),
          change: "In progress",
          positive: null,
          description: "Waiting for confirmation",
          icon: Clock3,
          tone: "amber",
        },
        {
          title: "Completed Orders",
          value: dashboard.stats.completedOrders.toLocaleString(),
          change: "Delivered",
          description: "Successfully delivered",
          icon: CheckCircle2,
          tone: "green",
        },
        {
          title: "Wishlist Items",
          value: wishlistCount.toLocaleString(),
          change: "Saved items",
          positive: null,
          description: "Your favorite products",
          icon: Heart,
          tone: "rose",
        },
      ]
    : [];

  const orderOverview = dashboard
    ? orderOverviewConfig.map((item) => ({
        ...item,
        value: dashboard.stats[item.key].toLocaleString(),
      }))
    : [];

  if (isPending || !session || !isCustomer) {
    return null;
  }

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-green-50">
          <Loader2 size={30} className="animate-spin text-[#16852B]" />
        </div>
        <p className="text-sm font-semibold text-slate-600">
          Preparing your shopping dashboard...
        </p>
        <p className="text-xs text-slate-400">
          Fetching your latest orders and activity.
        </p>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <ShoppingBag size={28} />
        </div>
        <h2 className="mt-4 text-lg font-extrabold text-slate-900">
          Unable to Load Dashboard
        </h2>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          {error}
        </p>
        <button
          type="button"
          onClick={() => setRefreshKey((value) => value + 1)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#116D23]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#126b2a] via-[#16852B] to-[#239b42] p-6 text-white shadow-sm sm:p-8"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/15 px-3 py-1.5 text-xs font-semibold text-green-50">
              <CalendarDays size={14} />
              {currentDate || "Welcome to GreenBasket"}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold text-green-50">
              <span className="size-1.5 animate-pulse rounded-full bg-green-300" />
              Live Dashboard
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome Back, {isPending ? "..." : firstName}! 👋
          </h1>

          <p className="mt-2 text-sm text-green-50">
            {user?.email || "Welcome to GreenBasket"}
          </p>

          <p className="mt-3 max-w-lg text-sm leading-7 text-green-50">
            Manage your orders, discover fresh groceries and enjoy a better
            shopping experience with GreenBasket.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#16852B] transition hover:bg-green-50"
            >
              Start Shopping
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/customer/orders"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              My Orders
              <ShoppingBag size={16} />
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-20 size-72 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-32 right-48 size-72 rounded-full border-[35px] border-white/10" />

        <div className="pointer-events-none absolute bottom-6 right-7 hidden rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm lg:block">
          <div className="flex items-center gap-2 text-green-50">
            <Wallet size={17} />
            <span className="text-xs font-semibold">Total Spent</span>
          </div>
          <p className="mt-2 text-2xl font-extrabold">
            {formatCurrency(dashboard?.stats.totalSpent || 0)}
          </p>
          <p className="mt-1 text-[10px] text-green-100">
            Based on completed payments
          </p>
        </div>
      </motion.div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Dashboard data could not be refreshed. Showing previously loaded data.
          {" "}{error}
        </div>
      )}

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Shopping Overview
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              A quick look at your shopping activities
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => setRefreshKey((value) => value + 1)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-600 transition hover:border-[#16852B]/30 hover:text-[#16852B] disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => (
            <StatCard key={stat.title} stat={stat} index={index} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SectionCard
            title="Recent Orders"
            subtitle="Keep track of your latest purchases"
            action={
              <SectionLink
                href="/customer/orders"
                label="View All Orders"
              />
            }
          >
            {dashboard?.recentOrders.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-6 py-3 font-bold">Order ID</th>
                      <th className="px-6 py-3 font-bold">Date</th>
                      <th className="px-6 py-3 font-bold">Items</th>
                      <th className="px-6 py-3 font-bold">Amount</th>
                      <th className="px-6 py-3 font-bold">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-xs">
                    {dashboard.recentOrders.map((order) => (
                      <tr
                        key={order.orderId}
                        className="transition hover:bg-[#F8FAFC]"
                      >
                        <td className="px-6 py-4 font-bold text-slate-900">
                          {order.id}
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          {order.date}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {order.items} Items
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">
                          {formatCurrency(order.amount)}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-green-50 text-[#16852B]">
                  <ShoppingBag size={25} />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-800">
                  No Orders Yet
                </h3>
                <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                  Your recent purchases will appear here once you place your first order.
                </p>
                <Link
                  href="/shop"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#16852B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#116D23]"
                >
                  Explore Products
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </SectionCard>
        </div>

        <SectionCard
          title="Order Overview"
          subtitle="Your shopping activity"
          action={
            <SectionLink
              href="/customer/orders"
              label="View Orders"
            />
          }
        >
          <div className="space-y-5 p-5 sm:p-6">
            {orderOverview.map((item) => {
              const Icon = item.icon;

              const iconStyles: Record<string, string> = {
                amber: "bg-amber-50 text-amber-600",
                blue: "bg-blue-50 text-blue-600",
                green: "bg-green-50 text-green-600",
              };

              return (
                <div key={item.title} className="flex items-center gap-3">
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconStyles[item.tone]}`}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  <span className="text-sm font-extrabold text-slate-900">
                    {item.value}
                  </span>
                </div>
              );
            })}

            <div className="rounded-xl border border-[#16852B]/10 bg-[#F0FDF4] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Total Spending
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Verified payments and delivered COD
                  </p>
                </div>
                <p className="text-base font-extrabold text-[#16852B]">
                  {formatCurrency(dashboard?.stats.totalSpent || 0)}
                </p>
              </div>
            </div>

            <Link
              href="/customer/orders"
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#16852B]/20 text-xs font-bold text-[#16852B] transition hover:bg-[#F0FDF4]"
            >
              Track Your Orders
              <ArrowRight size={15} />
            </Link>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Quick Actions"
        subtitle="Everything you need, just one click away"
      >
        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4 sm:p-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;

            return (
              <motion.div
                key={action.title}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18, delay: index * 0.04 }}
              >
                <Link
                  href={action.href}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 transition hover:border-[#16852B]/30 hover:bg-[#F0FDF4]/60"
                >
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#16852B] shadow-sm transition group-hover:bg-[#16852B] group-hover:text-white">
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {action.title}
                    </p>
                    <p className="mt-1 truncate text-[11px] text-slate-500">
                      {action.description}
                    </p>
                  </div>

                  <ChevronRight
                    size={16}
                    className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#16852B]"
                  />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </SectionCard>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[#16852B]/10 bg-gradient-to-r from-[#F0FDF4] via-white to-[#F7FAF7] p-5 sm:flex-row sm:items-center sm:p-6"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#16852B] text-white shadow-sm">
            <MapPin size={20} />
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Freshness at Your Doorstep
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Discover fresh products and get them delivered to your home.
            </p>
          </div>
        </div>

        <Link
          href="/shop"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 text-xs font-bold text-white transition hover:bg-[#126D2B]"
        >
          Explore Shop
          <ArrowRight size={16} />
        </Link>
      </motion.div>
    </div>
  );
}
