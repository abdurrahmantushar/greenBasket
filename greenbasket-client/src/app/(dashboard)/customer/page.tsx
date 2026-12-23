"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useSession } from "@/lib/auth-client";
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
  TrendingUp,
  CalendarDays,
} from "lucide-react";
import {
  DemoDataBadge,
  SectionCard,
  SectionLink,
  StatCard,
  StatusBadge,
  type StatItem,
} from "@/components/dashboard/dashboard-shared";



const stats: StatItem[] = [
  {
    title: "Total Orders",
    value: "24",
    change: "+12.5%",
    description: "All your purchases",
    icon: ShoppingBag,
    tone: "blue",
  },
  {
    title: "Pending Orders",
    value: "03",
    change: "In progress",
    positive: null,
    description: "Waiting for delivery",
    icon: Clock3,
    tone: "amber",
  },
  {
    title: "Completed Orders",
    value: "18",
    change: "+8.2%",
    description: "Successfully delivered",
    icon: CheckCircle2,
    tone: "green",
  },
  {
    title: "Wishlist Items",
    value: "12",
    change: "Saved items",
    positive: null,
    description: "Your favorite products",
    icon: Heart,
    tone: "rose",
  },
];

const orders = [
  {
    id: "#GB-2026001",
    date: "Dec 20, 2026",
    items: 4,
    amount: 850,
    status: "Delivered",
  },
  {
    id: "#GB-2026002",
    date: "Dec 21, 2026",
    items: 6,
    amount: 1250,
    status: "Processing",
  },
  {
    id: "#GB-2026003",
    date: "Dec 22, 2026",
    items: 3,
    amount: 540,
    status: "Pending",
  },
];

type OrderOverviewItem = {
  title: string;
  description: string;
  value: string;
  icon: typeof Package;
  tone: "amber" | "blue" | "green";
};

const orderOverview: OrderOverviewItem[] = [
  {
    title: "Processing",
    description: "Your order is being prepared",
    value: "03",
    icon: Package,
    tone: "amber",
  },
  {
    title: "On the Way",
    description: "Orders out for delivery",
    value: "02",
    icon: Truck,
    tone: "blue",
  },
  {
    title: "Delivered",
    description: "Successfully completed",
    value: "18",
    icon: CheckCircle2,
    tone: "green",
  },
];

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


export default function CustomerDashboard() {
  const { data: session, isPending } = useSession();

  const user = session?.user;
  const userName = user?.name || "Customer";
  const firstName = userName.split(" ")[0];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#126b2a] to-[#239b42] p-6 text-white shadow-sm sm:p-8"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-green-50">
              <CalendarDays size={14} />
              December 22, 2026
            </span>
            <DemoDataBadge />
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

          <Link
            href="/shop"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#16852B] transition hover:bg-green-50"
          >
            Start Shopping
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-20 size-72 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-32 right-48 size-72 rounded-full border-[35px] border-white/10" />
      </motion.div>

      <div>
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Shopping Overview
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            A quick look at your shopping activities
          </p>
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
                  {orders.map((order) => (
                    <tr
                      key={order.id}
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
                        ৳{order.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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

              const iconStyles: Record<OrderOverviewItem["tone"], string> = {
                amber: "bg-amber-50 text-amber-600",
                blue: "bg-blue-50 text-blue-600",
                green: "bg-green-50 text-green-600",
              };
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3"
                >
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
                whileHover={{ x: 3 }}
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

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#16852B]/10 bg-gradient-to-r from-[#F0FDF4] to-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#16852B] text-white">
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
          <TrendingUp size={16} />
        </Link>
      </div>
    </div>
  );
}