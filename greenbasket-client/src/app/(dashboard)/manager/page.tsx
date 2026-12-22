"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { toast } from "sonner";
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
type AlertTab = "Low Stock" | "Out of Stock";

type SalesPoint = {
  label: string;
  sales: number;
  orders: number;
};

type StatusPoint = { name: string; value: number; color: string };

const periodOptions = ["Daily", "Weekly", "Monthly"] as const;
const alertOptions = ["Low Stock", "Out of Stock"] as const;

const analytics: Record<
  PeriodKey,
  { series: SalesPoint[]; status: StatusPoint[] }
> = {
  Daily: {
    series: [
      { label: "Mon", sales: 12400, orders: 28 },
      { label: "Tue", sales: 15800, orders: 35 },
      { label: "Wed", sales: 14200, orders: 31 },
      { label: "Thu", sales: 18600, orders: 42 },
      { label: "Fri", sales: 22300, orders: 49 },
      { label: "Sat", sales: 24800, orders: 56 },
      { label: "Sun", sales: 19700, orders: 44 },
    ],
    status: [
      { name: "Completed", value: 186, color: "#16852B" },
      { name: "Processing", value: 48, color: "#0EA5E9" },
      { name: "Pending", value: 29, color: "#F59E0B" },
      { name: "Cancelled", value: 11, color: "#E62E20" },
    ],
  },
  Weekly: {
    series: [
      { label: "Week 1", sales: 72400, orders: 168 },
      { label: "Week 2", sales: 86100, orders: 198 },
      { label: "Week 3", sales: 94800, orders: 224 },
      { label: "Week 4", sales: 103600, orders: 246 },
    ],
    status: [
      { name: "Completed", value: 742, color: "#16852B" },
      { name: "Processing", value: 186, color: "#0EA5E9" },
      { name: "Pending", value: 104, color: "#F59E0B" },
      { name: "Cancelled", value: 38, color: "#E62E20" },
    ],
  },
  Monthly: {
    series: [
      { label: "Aug", sales: 248000, orders: 580 },
      { label: "Sep", sales: 274000, orders: 640 },
      { label: "Oct", sales: 296000, orders: 690 },
      { label: "Nov", sales: 318000, orders: 745 },
      { label: "Dec", sales: 342000, orders: 802 },
    ],
    status: [
      { name: "Completed", value: 2032, color: "#16852B" },
      { name: "Processing", value: 68, color: "#0EA5E9" },
      { name: "Pending", value: 47, color: "#F59E0B" },
      { name: "Cancelled", value: 37, color: "#E62E20" },
    ],
  },
};

const stats: StatItem[] = [
  {
    title: "Total Products",
    value: "428",
    change: "+16",
    description: "In catalog",
    icon: Package,
    tone: "green",
  },
  {
    title: "Active Products",
    value: "386",
    change: "90.2%",
    description: "Available to shoppers",
    icon: CheckCircle2,
    tone: "blue",
  },
  {
    title: "Low Stock Products",
    value: "29",
    change: "Restock soon",
    positive: null,
    description: "Below threshold",
    icon: AlertTriangle,
    tone: "amber",
  },
  {
    title: "Out of Stock Products",
    value: "13",
    change: "Action needed",
    positive: false,
    description: "Unavailable",
    icon: PackageX,
    tone: "rose",
  },
  {
    title: "Total Orders",
    value: "2,184",
    change: "14.8%",
    description: "vs. last month",
    icon: ShoppingBag,
    tone: "green",
  },
  {
    title: "Pending Orders",
    value: "47",
    change: "To process",
    positive: null,
    description: "Awaiting fulfillment",
    icon: Clock3,
    tone: "amber",
  },
  {
    title: "Completed Orders",
    value: "2,032",
    change: "93.0%",
    description: "Successfully delivered",
    icon: CheckCircle2,
    tone: "blue",
  },
  {
    title: "Total Store Revenue",
    value: "৳318,420",
    change: "19.6%",
    description: "vs. last month",
    icon: Wallet,
    tone: "green",
  },
];

const productPerformance = [
  { name: "Fresh Apples", revenue: 42800, units: 612 },
  { name: "Broccoli", revenue: 31500, units: 524 },
  { name: "Fresh Milk", revenue: 28400, units: 488 },
  { name: "Orange Juice", revenue: 24100, units: 392 },
  { name: "Farm Eggs", revenue: 19800, units: 356 },
];

const recentOrders = [
  {
    id: "#GB-20260842",
    customer: "Nadia Rahman",
    date: "Dec 22, 2026",
    amount: "৳2,450",
    payment: "SSLCommerz",
    status: "Pending",
  },
  {
    id: "#GB-20260841",
    customer: "Tanvir Ahmed",
    date: "Dec 22, 2026",
    amount: "৳1,875",
    payment: "Cash on Delivery",
    status: "Processing",
  },
  {
    id: "#GB-20260839",
    customer: "Imran Hossain",
    date: "Dec 21, 2026",
    amount: "৳980",
    payment: "SSLCommerz",
    status: "Completed",
  },
  {
    id: "#GB-20260836",
    customer: "Sadia Islam",
    date: "Dec 21, 2026",
    amount: "৳3,120",
    payment: "bKash",
    status: "Completed",
  },
  {
    id: "#GB-20260834",
    customer: "Farhana Akter",
    date: "Dec 20, 2026",
    amount: "৳1,640",
    payment: "Nagad",
    status: "Cancelled",
  },
  {
    id: "#GB-20260831",
    customer: "Rafiul Karim",
    date: "Dec 20, 2026",
    amount: "৳2,190",
    payment: "Cash on Delivery",
    status: "Completed",
  },
];

const inventoryAlerts: Record<
  AlertTab,
  Array<{ name: string; sku: string; stock: number; image: string }>
> = {
  "Low Stock": [
    {
      name: "Organic Broccoli",
      sku: "GB-VEG-014",
      stock: 8,
      image: "/images/products/broccoli.png",
    },
    {
      name: "Fresh Milk 1L",
      sku: "GB-DAI-021",
      stock: 12,
      image: "/images/products/fresh-milk.png",
    },
    {
      name: "Orange Juice 1L",
      sku: "GB-BEV-037",
      stock: 6,
      image: "/images/products/orange-juice.png",
    },
    {
      name: "Red Apples 1kg",
      sku: "GB-FRU-009",
      stock: 9,
      image: "/images/products/apples.png",
    },
  ],
  "Out of Stock": [
    {
      name: "Farm Fresh Eggs",
      sku: "GB-DAI-018",
      stock: 0,
      image: "/images/categories/dairy-eggs.png",
    },
    {
      name: "Whole Wheat Bread",
      sku: "GB-BAK-042",
      stock: 0,
      image: "/images/categories/bakery-snacks.png",
    },
    {
      name: "Basmati Rice 5kg",
      sku: "GB-RIC-011",
      stock: 0,
      image: "/images/categories/rice-pulses.png",
    },
    {
      name: "Greek Yogurt 500g",
      sku: "GB-DAI-029",
      stock: 0,
      image: "/images/categories/dairy-eggs.png",
    },
  ],
};

const topProducts = [
  {
    name: "Fresh Apples",
    category: "Fruits & Vegetables",
    units: "612",
    revenue: "৳42,800",
    image: "/images/products/apples.png",
  },
  {
    name: "Organic Broccoli",
    category: "Fruits & Vegetables",
    units: "524",
    revenue: "৳31,500",
    image: "/images/products/broccoli.png",
  },
  {
    name: "Fresh Milk 1L",
    category: "Dairy & Eggs",
    units: "488",
    revenue: "৳28,400",
    image: "/images/products/fresh-milk.png",
  },
  {
    name: "Orange Juice 1L",
    category: "Beverages",
    units: "392",
    revenue: "৳24,100",
    image: "/images/products/orange-juice.png",
  },
];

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

const axisTick = { fontSize: 11, fill: "#64748B" };

export default function ManagerDashboardPage() {
  const { data: session, isPending } = useSession();
  const [period, setPeriod] = useState<PeriodKey>("Daily");
  const [alertTab, setAlertTab] = useState<AlertTab>("Low Stock");

  const activeAnalytics = analytics[period];
  const totalStatusOrders = activeAnalytics.status.reduce(
    (sum, item) => sum + item.value,
    0
  );
  const userName = isPending
    ? "Store Manager"
    : session?.user?.name || "Store Manager";

  const handleUpdateStock = (name: string) => {
    toast.info(
      `Stock update for ${name} will be available once the inventory API is connected.`
    );
  };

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
            Track your store inventory, sales performance, and customer orders.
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
            Sales Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Store revenue and order trends
          </p>
        </div>
        <SegmentTabs
          options={periodOptions}
          value={period}
          onChange={setPeriod}
          label="Sales reporting period"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard
          title="Sales Performance"
          subtitle={`Store sales · ${period}`}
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
                    tickFormatter={(value: number) => `৳${Math.round(value / 1000)}k`}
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
          </ChartState>
        </SectionCard>

        <SectionCard
          title="Orders Overview"
          subtitle={`Orders received · ${period}`}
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
          subtitle={`Store order breakdown · ${period}`}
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
          title="Product Performance"
          subtitle="Revenue by top products"
        >
          <ChartState>
            <ChartFrame>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={productPerformance}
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
                    tickFormatter={(value: number) => `৳${Math.round(value / 1000)}k`}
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
          </ChartState>
        </SectionCard>
      </div>

      <SectionCard
        title="Recent Orders"
        subtitle="Latest orders placed in your store"
        action={<SectionLink href="/manager/orders" label="View All Orders" />}
      >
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
              {recentOrders.map((order) => (
                <tr key={order.id} className="transition hover:bg-[#F8FAFC]">
                  <td className="px-6 py-4 font-bold text-slate-900">
                    {order.id}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">
                    {order.customer}
                  </td>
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
                Products that need restocking soon
              </p>
            </div>
          </div>
          <SegmentTabs
            options={alertOptions}
            value={alertTab}
            onChange={setAlertTab}
            label="Inventory alert type"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4 sm:p-6">
          {inventoryAlerts[alertTab].map((item) => (
            <div
              key={item.sku}
              className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3"
            >
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-900">
                  {item.name}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">{item.sku}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      item.stock === 0
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {item.stock} in stock
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateStock(item.name)}
                    title="Stock updates will be available after API integration"
                    className="text-[11px] font-bold text-[#16852B] transition hover:underline"
                  >
                    Update Stock
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <SectionCard
          title="Top Selling Products"
          subtitle="Best performers this month"
          action={<SectionLink href="/manager/products" label="Manage Products" />}
          className="xl:col-span-2"
        >
          <div className="divide-y divide-slate-100">
            {topProducts.map((product, index) => (
              <div
                key={product.name}
                className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6"
              >
                <span className="w-5 text-xs font-bold text-slate-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-[#F0FDF4]">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {product.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {product.category}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900">
                    {product.units} units
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#16852B]">
                    {product.revenue}
                  </p>
                </div>
              </div>
            ))}
          </div>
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
