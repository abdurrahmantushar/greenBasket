"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  ArrowRight,
  ArrowUpRight,
  Users,
  UserRoundCheck,
  Store,
  Package,
  ShoppingBag,
  Wallet,
  Clock3,
  CreditCard,
  Boxes,
  Tags,
  ChevronRight,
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
  type AdminDashboardData,
  type DashboardPeriod,
} from "@/services/dashboard.service";

const periodOptions = ["Daily", "Weekly", "Monthly"] as const;

const axisTick = { fontSize: 11, fill: "#64748B" };

const formatCurrency = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 0,
  })}`;

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isAdmin = session?.user?.role === "admin";

  const [period, setPeriod] = useState<DashboardPeriod>("Daily");
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    if (!session || !isAdmin) {
      router.replace("/");
    }
  }, [session, isPending, isAdmin, router]);

  useEffect(() => {
    if (isPending || !session || !isAdmin) return;

    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await dashboardService.getAdminDashboard(period);

        if (isMounted) {
          setDashboard(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load admin dashboard.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [period, refreshKey, isPending, session, isAdmin]);

  const userName = isPending ? "Admin" : session?.user?.name || "Admin";

  const stats: StatItem[] = dashboard
    ? [
        {
          title: "Total Users",
          value: dashboard.stats.totalUsers.toLocaleString(),
          change: "Live",
          description: "All registered users",
          icon: Users,
          tone: "green",
        },
        {
          title: "Total Customers",
          value: dashboard.stats.totalCustomers.toLocaleString(),
          change: "Live",
          description: "Registered customers",
          icon: UserRoundCheck,
          tone: "blue",
        },
        {
          title: "Store Managers",
          value: dashboard.stats.totalManagers.toLocaleString(),
          change: "Live",
          description: "Registered managers",
          icon: UserRoundCheck,
          tone: "green",
        },
        {
          title: "Total Stores",
          value: dashboard.stats.totalStores.toLocaleString(),
          change: "Live",
          description: `${dashboard.stats.activeStores.toLocaleString()} active stores`,
          icon: Store,
          tone: "blue",
        },
        {
          title: "Total Products",
          value: dashboard.stats.totalProducts.toLocaleString(),
          change: "Live",
          description: `${dashboard.stats.availableProducts.toLocaleString()} available products`,
          icon: Package,
          tone: "amber",
        },
        {
          title: "Total Orders",
          value: dashboard.stats.totalOrders.toLocaleString(),
          change: "Live",
          description: `${dashboard.stats.pendingOrders.toLocaleString()} pending orders`,
          icon: ShoppingBag,
          tone: "green",
        },
        {
          title: "Platform Revenue",
          value: formatCurrency(dashboard.stats.platformRevenue),
          change: "Verified",
          description: "Successful payments only",
          icon: Wallet,
          tone: "green",
        },
        {
          title: "Pending Approvals",
          value: dashboard.stats.pendingApprovals.toLocaleString(),
          change: "Action needed",
          positive: null,
          description: "Manager applications",
          icon: Clock3,
          tone: "amber",
        },
      ]
    : [];

  const activeAnalytics = dashboard?.analytics;

  const totalStatusOrders =
    activeAnalytics?.status.reduce(
      (sum, item) => sum + item.value,
      0,
    ) || 0;

  const quickActions = [
    {
      title: "Manage Users",
      description: "View and manage platform users",
      href: "/admin/users",
      icon: Users,
    },
    {
      title: "Manage Managers",
      description: "Review manager applications",
      href: "/admin/store-managers",
      icon: UserRoundCheck,
    },
    {
      title: "Manage Stores",
      description: "Manage registered grocery stores",
      href: "/admin/stores",
      icon: Store,
    },
    {
      title: "Manage Products",
      description: "Monitor marketplace products",
      href: "/admin/products",
      icon: Boxes,
    },
    {
      title: "Manage Categories",
      description: "Organize product categories",
      href: "/admin/categories",
      icon: Tags,
    },
    {
      title: "Transactions",
      description: "Review payment transactions",
      href: "/admin/transactions",
      icon: CreditCard,
    },
  ];

  if (isPending || !session || !isAdmin) {
    return null;
  }

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-[#16852B]" size={34} />
        <p className="text-sm font-medium text-slate-500">
          Loading admin dashboard...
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
        <p className="mt-2 max-w-md text-sm text-slate-500">
          {error}
        </p>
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
            Monitor your marketplace performance, users, stores, and transactions.
          </p>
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
            Platform Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Marketplace revenue, orders, and user growth
          </p>
        </div>
        <SegmentTabs
          options={periodOptions}
          value={period}
          onChange={(value) => setPeriod(value as DashboardPeriod)}
          label="Platform reporting period"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard
          title="Revenue Performance"
          subtitle={`Verified payment revenue · ${period}`}
        >
          <ChartState>
            {activeAnalytics?.series.some((point) => point.revenue > 0) ? (
              <ChartFrame>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activeAnalytics.series}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="adminRevenueFill"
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
                      dataKey="revenue"
                      name="Revenue"
                      stroke="#16852B"
                      strokeWidth={2.5}
                      fill="url(#adminRevenueFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartFrame>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                No verified revenue data available for this period.
              </div>
            )}
          </ChartState>
        </SectionCard>

        <SectionCard
          title="Orders Overview"
          subtitle={`Marketplace orders · ${period}`}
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
          subtitle={`Marketplace order breakdown · ${period}`}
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
                          {Math.round((entry.value / totalStatusOrders) * 100)}%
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
          title="User Growth"
          subtitle={`New registered users · ${period}`}
        >
          <ChartState>
            {activeAnalytics?.series.some((point) => point.users > 0) ? (
              <ChartFrame>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activeAnalytics.series}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="adminUserFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.24} />
                        <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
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
                      width={40}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="users"
                      name="New Users"
                      stroke="#0EA5E9"
                      strokeWidth={2.5}
                      fill="url(#adminUserFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartFrame>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                No new user data available for this period.
              </div>
            )}
          </ChartState>
        </SectionCard>
      </div>

      <SectionCard
        title="Recent Orders"
        subtitle="Latest customer orders across all stores"
        action={<SectionLink href="/admin/orders" label="View All Orders" />}
      >
        {dashboard?.recentOrders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-bold">Order ID</th>
                  <th className="px-6 py-3 font-bold">Customer</th>
                  <th className="px-6 py-3 font-bold">Store</th>
                  <th className="px-6 py-3 font-bold">Order Date</th>
                  <th className="px-6 py-3 font-bold">Amount</th>
                  <th className="px-6 py-3 font-bold">Payment</th>
                  <th className="px-6 py-3 font-bold">Status</th>
                  <th className="px-6 py-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {dashboard.recentOrders.map((order) => (
                  <tr key={order.orderId} className="transition hover:bg-[#F8FAFC]">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      #{order.id}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-700">
                        {order.customer}
                      </p>
                      {order.customerEmail && (
                        <p className="mt-1 text-[10px] text-slate-400">
                          {order.customerEmail}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{order.store}</td>
                    <td className="px-6 py-4 text-slate-500">{order.date}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {formatCurrency(order.amount)}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{order.payment}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href="/admin/orders"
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
            No orders have been placed yet.
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Manager Approval Requests"
        subtitle="Review pending store manager applications"
        action={<SectionLink href="/admin/store-managers" label="Manage Managers" />}
      >
        {dashboard?.managerRequests.length ? (
          <div className="divide-y divide-slate-100">
            {dashboard.managerRequests.map((manager) => (
              <motion.div
                key={manager.id}
                whileHover={{ x: 3 }}
                transition={{ duration: 0.18 }}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-sm font-extrabold text-[#16852B]">
                    {manager.initials || "M"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {manager.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {manager.email}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {manager.store} · Applied {manager.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                    {manager.status}
                  </span>
                  <Link
                    href="/admin/store-managers"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#16852B] hover:underline"
                  >
                    Review
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            No pending manager applications.
          </div>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard
          title="Top Performing Stores"
          subtitle="Stores ranked by verified payment revenue"
          action={<SectionLink href="/admin/stores" label="View All Stores" />}
        >
          {dashboard?.topStores.length ? (
            <div className="divide-y divide-slate-100">
              {dashboard.topStores.map((store, index) => (
                <div
                  key={store.id}
                  className="flex flex-wrap items-center gap-3 px-5 py-4 sm:px-6"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-xs font-extrabold text-[#16852B]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {store.name}
                    </p>
                    <p className="mt-1 line-clamp-1 text-[11px] text-slate-400">
                      {store.location} · {store.orders.toLocaleString()} orders
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-slate-900">
                      {formatCurrency(store.revenue)}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Verified revenue
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center text-sm text-slate-400">
              No store performance data available yet.
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Recent Transactions"
          subtitle="Latest SSLCommerz payment transactions"
          action={<SectionLink href="/admin/transactions" label="View All" />}
        >
          {dashboard?.recentTransactions.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left">
                <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-bold">Transaction</th>
                    <th className="px-5 py-3 font-bold">Amount</th>
                    <th className="px-5 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {dashboard.recentTransactions.map((transaction) => (
                    <tr key={transaction.id} className="transition hover:bg-[#F8FAFC]">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {transaction.tranId}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {transaction.store}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {transaction.date}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {formatCurrency(transaction.amount)}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {transaction.type}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={transaction.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-12 text-center text-sm text-slate-400">
              No payment transactions available yet.
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Quick Actions"
        subtitle="Shortcuts to manage your marketplace"
      >
        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3 sm:p-6">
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

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#16852B]/10 bg-gradient-to-r from-[#F0FDF4] to-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#16852B] text-white">
            <Wallet size={21} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              GreenBasket Platform Control
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Manage users, stores, products, and platform activity from one place.
            </p>
          </div>
        </div>
        <Link
          href="/admin/stores"
          className="flex w-fit items-center gap-2 rounded-xl bg-[#16852B] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#126D2B]"
        >
          Manage Platform
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </div>
  );
}
