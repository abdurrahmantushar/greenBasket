
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Package,
  PackageX,
  Plus,
  ShoppingBag,
  Store,
  Wallet,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  ChartFrame,
  ChartState,
  ChartTooltip,
  SectionCard,
  SectionLink,
  SegmentTabs,
  StatCard,
  StatusBadge,
  type StatItem,
} from "@/components/dashboard/dashboard-shared";
import { useSession } from "@/lib/auth-client";
import {
  dashboardService,
  type DashboardPeriod,
  type ManagerDashboardData,
} from "@/services/dashboard.service";

type AlertTab = "Low Stock" | "Out of Stock";

const periodOptions = ["Daily", "Weekly", "Monthly"] as const;
const alertOptions = ["Low Stock", "Out of Stock"] as const;

const axisTick = { fontSize: 11, fill: "#64748B" };

const formatCurrency = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 0,
  })}`;

export default function ManagerDashboardPage() {
  const { data: session, isPending } = useSession();

  const [period, setPeriod] = useState<DashboardPeriod>("Daily");
  const [alertTab, setAlertTab] = useState<AlertTab>("Low Stock");
  const [dashboard, setDashboard] = useState<ManagerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await dashboardService.getManagerDashboard(period);

        if (isMounted) {
          setDashboard(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load manager dashboard.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [period, refreshKey]);

  const userName = isPending
    ? "Store Manager"
    : session?.user?.name || "Store Manager";

  const stats: StatItem[] = dashboard
    ? [
        {
          title: "Total Products",
          value: dashboard.stats.totalProducts.toLocaleString(),
          change: "Live",
          description: "In your store catalog",
          icon: Package,
          tone: "green",
        },
        {
          title: "Active Products",
          value: dashboard.stats.activeProducts.toLocaleString(),
          change:
            dashboard.stats.totalProducts > 0
              ? `${(
                  (dashboard.stats.activeProducts /
                    dashboard.stats.totalProducts) *
                  100
                ).toFixed(1)}%`
              : "0%",
          description: "Available to shoppers",
          icon: CheckCircle2,
          tone: "blue",
        },
        {
          title: "Low Stock Products",
          value: dashboard.stats.lowStockProducts.toLocaleString(),
          change: "Restock soon",
          positive: null,
          description: "10 or fewer units",
          icon: AlertTriangle,
          tone: "amber",
        },
        {
          title: "Out of Stock Products",
          value: dashboard.stats.outOfStockProducts.toLocaleString(),
          change: "Action needed",
          positive: false,
          description: "Unavailable products",
          icon: PackageX,
          tone: "rose",
        },
        {
          title: "Total Orders",
          value: dashboard.stats.totalOrders.toLocaleString(),
          change: "Live",
          description: "Orders in your store",
          icon: ShoppingBag,
          tone: "green",
        },
        {
          title: "Pending Orders",
          value: dashboard.stats.pendingOrders.toLocaleString(),
          change: "To process",
          positive: null,
          description: "Awaiting fulfillment",
          icon: Clock3,
          tone: "amber",
        },
        {
          title: "Completed Orders",
          value: dashboard.stats.completedOrders.toLocaleString(),
          change: "Live",
          description: "Successfully delivered",
          icon: CheckCircle2,
          tone: "blue",
        },
        {
          title: "Total Store Revenue",
          value: formatCurrency(dashboard.stats.totalRevenue),
          change: "Verified",
          description: "Paid online and delivered COD",
          icon: Wallet,
          tone: "green",
        },
      ]
    : [];

  const activeAnalytics = dashboard?.analytics;

  const totalStatusOrders =
    activeAnalytics?.status.reduce(
      (sum, item) => sum + item.value,
      0,
    ) || 0;

  const inventoryItems =
    alertTab === "Low Stock"
      ? dashboard?.inventoryAlerts.lowStock || []
      : dashboard?.inventoryAlerts.outOfStock || [];

  const quickActions = [
    {
      title: "Add New Product",
      description: "List a new item in your store",
      href: "/manager/products/add",
      icon: Plus,
    },
    {
      title: "Manage Products",
      description: "Update catalog and pricing",
      href: "/manager/products",
      icon: Boxes,
    },
    {
      title: "Manage Orders",
      description: "Review and process orders",
      href: "/manager/orders",
      icon: ShoppingBag,
    },
    {
      title: "Update Store Information",
      description: "Edit store details and hours",
      href: "/manager/my-store",
      icon: Store,
    },
  ];

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-[#16852B]" size={34} />
        <p className="text-sm font-medium text-slate-500">
          Loading manager dashboard...
        </p>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <RefreshCw size={25} />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Failed to Load Dashboard
        </h2>
        <p className="mt-2 max-w-md text-sm text-slate-500">{error}</p>
        <button
          type="button"
          onClick={() => setRefreshKey((value) => value + 1)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#116D23]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Welcome back, {userName}
            </h2>
            <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-[#16852B]">
              Live Data
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Track your store inventory, sales performance, and customer orders.
          </p>
          {dashboard?.store && (
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#16852B]">
              <Store size={13} />
              {dashboard.store.name}
              <span className="font-normal text-slate-400">
                · {dashboard.store.address}
              </span>
            </p>
          )}
          {dashboard?.generatedAt && (
            <p className="mt-1 text-[11px] text-slate-400">
              Last updated: {new Date(dashboard.generatedAt).toLocaleString()}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-[#16852B]/40 hover:text-[#16852B] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Unable to refresh the latest data. Showing the last successfully loaded data.
          {" "}{error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.title} stat={stat} index={index} />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Sales Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Store revenue and order trends
          </p>
        </div>
        <SegmentTabs
          options={periodOptions}
          value={period}
          onChange={(value) => setPeriod(value as DashboardPeriod)}
          label="Sales reporting period"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard
          title="Sales Performance"
          subtitle={`Verified store sales · ${period}`}
        >
          <ChartState>
            {activeAnalytics?.series.some((point) => point.sales > 0) ? (
              <ChartFrame>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activeAnalytics.series}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="managerSalesFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="5%" stopColor="#16852B" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#16852B" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E2E8F0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value: number) =>
                        `৳${Math.round(value / 1000)}k`
                      }
                      width={56}
                    />
                    <Tooltip
                      content={<ChartTooltip prefix="৳" />}
                      cursor={{ stroke: "#16852B", strokeDasharray: "3 3" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      name="Sales"
                      stroke="#16852B"
                      strokeWidth={2.5}
                      fill="url(#managerSalesFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartFrame>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                No verified sales data available for this period.
              </div>
            )}
          </ChartState>
        </SectionCard>

        <SectionCard
          title="Orders Overview"
          subtitle={`Orders received · ${period}`}
        >
          <ChartState>
            {activeAnalytics?.series.some((point) => point.orders > 0) ? (
              <ChartFrame>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activeAnalytics.series}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E2E8F0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ fill: "#F0FDF4" }}
                    />
                    <Bar
                      dataKey="orders"
                      name="Orders"
                      fill="#16852B"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={38}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartFrame>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                No orders available for this period.
              </div>
            )}
          </ChartState>
        </SectionCard>

        <SectionCard
          title="Order Status Distribution"
          subtitle={`Store order breakdown · ${period}`}
        >
          <ChartState>
            {totalStatusOrders > 0 && activeAnalytics ? (
              <div className="flex flex-col items-center gap-4 px-5 pb-6 pt-3 sm:flex-row sm:px-6">
                <div className="relative h-[220px] w-full sm:w-1/2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={activeAnalytics.status}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={84}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {activeAnalytics.status.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Total Orders
                    </span>
                    <span className="text-xl font-extrabold text-slate-900">
                      {totalStatusOrders.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="w-full space-y-3 sm:w-1/2">
                  {activeAnalytics.status.map((entry) => (
                    <div
                      key={entry.name}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="font-semibold text-slate-600">
                          {entry.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {entry.value.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {Math.round(
                            (entry.value / totalStatusOrders) * 100,
                          )}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                No order status data available for this period.
              </div>
            )}
          </ChartState>
        </SectionCard>

        <SectionCard
          title="Product Performance"
          subtitle="Revenue by top selling products"
        >
          <ChartState>
            {dashboard?.productPerformance.length ? (
              <ChartFrame>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dashboard.productPerformance}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 6, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E2E8F0"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value: number) =>
                        `৳${Math.round(value / 1000)}k`
                      }
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                      width={100}
                    />
                    <Tooltip
                      content={<ChartTooltip prefix="৳" />}
                      cursor={{ fill: "#F0FDF4" }}
                    />
                    <Bar
                      dataKey="revenue"
                      name="Revenue"
                      fill="#16852B"
                      radius={[0, 6, 6, 0]}
                      maxBarSize={20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartFrame>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                No product sales data available yet.
              </div>
            )}
          </ChartState>
        </SectionCard>
      </div>

      <SectionCard
        title="Recent Orders"
        subtitle="Latest orders placed in your store"
        action={<SectionLink href="/manager/orders" label="View All Orders" />}
      >
        {dashboard?.recentOrders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-bold">Order ID</th>
                  <th className="px-6 py-3 font-bold">Customer</th>
                  <th className="px-6 py-3 font-bold">Order Date</th>
                  <th className="px-6 py-3 font-bold">Total Amount</th>
                  <th className="px-6 py-3 font-bold">Payment Method</th>
                  <th className="px-6 py-3 font-bold">Order Status</th>
                  <th className="px-6 py-3 text-right font-bold">Action</th>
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
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {order.customer}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{order.date}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {formatCurrency(order.amount)}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {order.payment}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href="/manager/orders"
                        className="inline-flex items-center gap-1 font-bold text-[#16852B] transition hover:underline"
                      >
                        View Details
                        <ArrowRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            No orders have been placed in this store yet.
          </div>
        )}
      </SectionCard>

      <section className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-100 bg-amber-50/60 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle size={19} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Inventory Alerts
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Products that need restocking
              </p>
            </div>
          </div>
          <SegmentTabs
            options={alertOptions}
            value={alertTab}
            onChange={(value) => setAlertTab(value as AlertTab)}
            label="Inventory alert type"
          />
        </div>

        {inventoryItems.length ? (
          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4 sm:p-6">
            {inventoryItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3"
              >
                <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package size={22} className="text-slate-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    ID: {item.id.slice(-8).toUpperCase()}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.stock === 0
                          ? "bg-rose-50 text-rose-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.stock} in stock
                    </span>
                    <Link
                      href="/manager/products"
                      className="text-[11px] font-bold text-[#16852B] transition hover:underline"
                    >
                      Update Stock
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            No {alertTab.toLowerCase()} products found.
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <SectionCard
          title="Top Selling Products"
          subtitle="Best performers in your store"
          action={<SectionLink href="/manager/products" label="Manage Products" />}
          className="xl:col-span-2"
        >
          {dashboard?.topProducts.length ? (
            <div className="divide-y divide-slate-100">
              {dashboard.topProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6"
                >
                  <span className="w-5 text-xs font-bold text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F0FDF4]">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package size={20} className="text-[#16852B]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {product.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {product.categoryId
                        ? `Category ID: ${product.categoryId.slice(-8)}`
                        : "Store product"}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-900">
                      {product.units.toLocaleString()} units
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#16852B]">
                      {formatCurrency(product.revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center text-sm text-slate-400">
              No product sales data available yet.
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Quick Actions"
          subtitle="Shortcuts to manage your store"
        >
          <div className="space-y-2.5 p-5 sm:p-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon;

              return (
                <motion.div
                  key={action.title}
                  whileHover={{ x: 3 }}
                  transition={{ duration: 0.18, delay: 0.03 * index }}
                >
                  <Link
                    href={action.href}
                    className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 transition hover:border-[#16852B]/30 hover:bg-[#F0FDF4]/60"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#16852B] shadow-sm transition group-hover:bg-[#16852B] group-hover:text-white">
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {action.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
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
      </div>
    </div>
  );
}
