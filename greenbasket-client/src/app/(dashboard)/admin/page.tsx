"use client";

import { useState } from "react";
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
  ArrowRight,
  ArrowUpRight,
  Users,
  UserRoundCheck,
  Store,
  Package,
  ShoppingBag,
  Wallet,
  CheckCircle2,
  Clock3,
  TrendingUp,
  ShieldCheck,
  Activity,
  Eye,
  CreditCard,
  UserPlus,
  Boxes,
  Tags,
  ChevronRight,
} from "lucide-react";
import {
  ChartFrame,
  ChartState,
  ChartTooltip,
  DemoDataBadge,
  SectionCard,
  SectionLink,
  SegmentTabs,
  StatCard,
  StatusBadge,
  type StatItem,
} from "@/components/dashboard/dashboard-shared";
import { useSession } from "@/lib/auth-client";

type PeriodKey = "Daily" | "Weekly" | "Monthly";

type AnalyticsPoint = {
  label: string;
  revenue: number;
  orders: number;
  users: number;
};

type StatusPoint = {
  name: string;
  value: number;
  color: string;
};

const periodOptions = ["Daily", "Weekly", "Monthly"] as const;

const analytics: Record<
  PeriodKey,
  { series: AnalyticsPoint[]; status: StatusPoint[] }
> = {
  Daily: {
    series: [
      { label: "Mon", revenue: 32500, orders: 128, users: 34 },
      { label: "Tue", revenue: 41800, orders: 156, users: 42 },
      { label: "Wed", revenue: 38600, orders: 142, users: 38 },
      { label: "Thu", revenue: 52700, orders: 189, users: 51 },
      { label: "Fri", revenue: 68400, orders: 235, users: 67 },
      { label: "Sat", revenue: 72500, orders: 264, users: 73 },
      { label: "Sun", revenue: 61800, orders: 221, users: 59 },
    ],
    status: [
      { name: "Completed", value: 1248, color: "#16852B" },
      { name: "Processing", value: 348, color: "#0EA5E9" },
      { name: "Pending", value: 186, color: "#F59E0B" },
      { name: "Cancelled", value: 82, color: "#E62E20" },
    ],
  },
  Weekly: {
    series: [
      { label: "Week 1", revenue: 184000, orders: 680, users: 142 },
      { label: "Week 2", revenue: 216000, orders: 795, users: 168 },
      { label: "Week 3", revenue: 248000, orders: 912, users: 194 },
      { label: "Week 4", revenue: 286000, orders: 1056, users: 226 },
    ],
    status: [
      { name: "Completed", value: 4820, color: "#16852B" },
      { name: "Processing", value: 1240, color: "#0EA5E9" },
      { name: "Pending", value: 680, color: "#F59E0B" },
      { name: "Cancelled", value: 260, color: "#E62E20" },
    ],
  },
  Monthly: {
    series: [
      { label: "Aug", revenue: 548000, orders: 1840, users: 420 },
      { label: "Sep", revenue: 624000, orders: 2150, users: 485 },
      { label: "Oct", revenue: 712000, orders: 2480, users: 560 },
      { label: "Nov", revenue: 786000, orders: 2760, users: 625 },
      { label: "Dec", revenue: 845250, orders: 3120, users: 710 },
    ],
    status: [
      { name: "Completed", value: 2032, color: "#16852B" },
      { name: "Processing", value: 680, color: "#0EA5E9" },
      { name: "Pending", value: 348, color: "#F59E0B" },
      { name: "Cancelled", value: 160, color: "#E62E20" },
    ],
  },
};

const stats: StatItem[] = [
  {
    title: "Total Users",
    value: "1,920",
    change: "+18.4%",
    description: "vs. last month",
    icon: Users,
    tone: "green",
  },
  {
    title: "Total Customers",
    value: "1,840",
    change: "+15.4%",
    description: "Registered customers",
    icon: UserRoundCheck,
    tone: "blue",
  },
  {
    title: "Store Managers",
    value: "48",
    change: "+4.6%",
    description: "Approved managers",
    icon: ShieldCheck,
    tone: "green",
  },
  {
    title: "Total Stores",
    value: "32",
    change: "+6.3%",
    description: "Registered stores",
    icon: Store,
    tone: "blue",
  },
  {
    title: "Total Products",
    value: "1,256",
    change: "+10.2%",
    description: "Marketplace catalog",
    icon: Package,
    tone: "amber",
  },
  {
    title: "Total Orders",
    value: "2,450",
    change: "+14.8%",
    description: "vs. last month",
    icon: ShoppingBag,
    tone: "green",
  },
  {
    title: "Platform Revenue",
    value: "৳845,250",
    change: "+19.6%",
    description: "vs. last month",
    icon: Wallet,
    tone: "green",
  },
  {
    title: "Pending Approvals",
    value: "12",
    change: "Action needed",
    positive: null,
    description: "Manager applications",
    icon: Clock3,
    tone: "amber",
  },
];

const recentOrders = [
  {
    id: "#GB-20260842",
    customer: "Nadia Rahman",
    store: "Fresh Mart",
    date: "Dec 22, 2026",
    amount: "৳2,450",
    payment: "SSLCommerz",
    status: "Pending",
  },
  {
    id: "#GB-20260841",
    customer: "Tanvir Ahmed",
    store: "Green Grocery",
    date: "Dec 22, 2026",
    amount: "৳1,875",
    payment: "Cash on Delivery",
    status: "Processing",
  },
  {
    id: "#GB-20260839",
    customer: "Imran Hossain",
    store: "Daily Needs",
    date: "Dec 21, 2026",
    amount: "৳980",
    payment: "SSLCommerz",
    status: "Completed",
  },
  {
    id: "#GB-20260836",
    customer: "Sadia Islam",
    store: "Fresh Mart",
    date: "Dec 21, 2026",
    amount: "৳3,120",
    payment: "bKash",
    status: "Completed",
  },
  {
    id: "#GB-20260834",
    customer: "Farhana Akter",
    store: "Organic House",
    date: "Dec 20, 2026",
    amount: "৳1,640",
    payment: "Nagad",
    status: "Cancelled",
  },
  {
    id: "#GB-20260831",
    customer: "Rafiul Karim",
    store: "Daily Needs",
    date: "Dec 20, 2026",
    amount: "৳2,190",
    payment: "Cash on Delivery",
    status: "Completed",
  },
];

const managerRequests = [
  {
    name: "Mohammad Hasan",
    email: "hasan@example.com",
    store: "Fresh Valley Store",
    date: "Dec 22, 2026",
    initials: "MH",
  },
  {
    name: "Nusrat Karim",
    email: "nusrat@example.com",
    store: "Daily Basket",
    date: "Dec 21, 2026",
    initials: "NK",
  },
  {
    name: "Arif Hossain",
    email: "arif@example.com",
    store: "Organic Corner",
    date: "Dec 20, 2026",
    initials: "AH",
  },
];

const topStores = [
  {
    name: "Fresh Mart",
    location: "Chattogram",
    orders: 450,
    revenue: "৳125,000",
    rating: "4.9",
  },
  {
    name: "Green Grocery",
    location: "Dhaka",
    orders: 385,
    revenue: "৳98,500",
    rating: "4.8",
  },
  {
    name: "Daily Needs",
    location: "Sylhet",
    orders: 320,
    revenue: "৳85,200",
    rating: "4.7",
  },
  {
    name: "Organic House",
    location: "Chattogram",
    orders: 286,
    revenue: "৳72,800",
    rating: "4.6",
  },
];

const transactions = [
  {
    id: "TXN-9021",
    store: "Fresh Mart",
    type: "Store Subscription",
    date: "Dec 22, 2026",
    amount: "৳2,500",
    status: "Completed",
  },
  {
    id: "TXN-9020",
    store: "Green Grocery",
    type: "Store Subscription",
    date: "Dec 21, 2026",
    amount: "৳2,500",
    status: "Completed",
  },
  {
    id: "TXN-9019",
    store: "Daily Needs",
    type: "Store Subscription",
    date: "Dec 20, 2026",
    amount: "৳1,500",
    status: "Pending",
  },
  {
    id: "TXN-9018",
    store: "Organic House",
    type: "Store Subscription",
    date: "Dec 19, 2026",
    amount: "৳2,500",
    status: "Completed",
  },
];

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
    description: "Review subscription payments",
    href: "/admin/transactions",
    icon: CreditCard,
  },
];

const axisTick = { fontSize: 11, fill: "#64748B" };

export default function AdminDashboardPage() {
  const { data: session, isPending } = useSession();
  const [period, setPeriod] = useState<PeriodKey>("Daily");

  const activeAnalytics = analytics[period];
  const totalStatusOrders = activeAnalytics.status.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const userName = isPending
    ? "Admin"
    : session?.user?.name || "Admin";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Welcome back, {userName}
            </h2>
            <DemoDataBadge />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your marketplace performance, users, stores, and transactions.
          </p>
        </div>
      </div>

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
          onChange={setPeriod}
          label="Platform reporting period"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard
          title="Revenue Performance"
          subtitle={`Platform revenue · ${period}`}
          badge={
            <span className="rounded-full bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-bold text-[#16852B]">
              +19.6%
            </span>
          }
        >
          <ChartState>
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
                    tickFormatter={(value: number) => `৳${Math.round(value / 1000)}k`}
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
          </ChartState>
        </SectionCard>

        <SectionCard
          title="Orders Overview"
          subtitle={`Marketplace orders · ${period}`}
        >
          <ChartState>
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
          </ChartState>
        </SectionCard>

        <SectionCard
          title="Order Status Distribution"
          subtitle={`Marketplace order breakdown · ${period}`}
        >
          <ChartState>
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
          </ChartState>
        </SectionCard>

        <SectionCard
          title="User Growth"
          subtitle={`New registered users · ${period}`}
        >
          <ChartState>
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
          </ChartState>
        </SectionCard>
      </div>

      <SectionCard
        title="Recent Orders"
        subtitle="Latest customer orders across all stores"
        action={<SectionLink href="/admin/orders" label="View All Orders" />}
      >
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
              {recentOrders.map((order) => (
                <tr key={order.id} className="transition hover:bg-[#F8FAFC]">
                  <td className="px-6 py-4 font-bold text-slate-900">
                    {order.id}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">
                    {order.customer}
                  </td>
                  <td className="px-6 py-4 text-slate-500">{order.store}</td>
                  <td className="px-6 py-4 text-slate-500">{order.date}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">
                    {order.amount}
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
      </SectionCard>

      <SectionCard
        title="Manager Approval Requests"
        subtitle="Review pending store manager applications"
        action={<SectionLink href="/admin/store-managers" label="Manage Managers" />}
      >
        <div className="divide-y divide-slate-100">
          {managerRequests.map((manager, index) => (
            <motion.div
              key={manager.email}
              whileHover={{ x: 3 }}
              transition={{ duration: 0.18 }}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-sm font-extrabold text-[#16852B]">
                  {manager.initials}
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
                  Pending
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
      </SectionCard>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard
          title="Top Performing Stores"
          subtitle="Highest performing stores across the marketplace"
          action={<SectionLink href="/admin/stores" label="View All Stores" />}
        >
          <div className="divide-y divide-slate-100">
            {topStores.map((store, index) => (
              <div
                key={store.name}
                className="flex flex-wrap items-center gap-3 px-5 py-4 sm:px-6"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-xs font-extrabold text-[#16852B]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {store.name}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {store.location} · {store.orders} orders
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-extrabold text-slate-900">
                    {store.revenue}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-amber-500">
                    ★ {store.rating}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Transactions"
          subtitle="Latest store subscription transactions"
          action={<SectionLink href="/admin/transactions" label="View All" />}
        >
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
                {transactions.map((transaction) => (
                  <tr key={transaction.id} className="transition hover:bg-[#F8FAFC]">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">
                        {transaction.id}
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
                        {transaction.amount}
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
            <Activity size={21} />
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