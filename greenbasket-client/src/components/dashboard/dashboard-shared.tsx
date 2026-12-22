"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CircleAlert,
  Inbox,
  RefreshCw,
} from "lucide-react";

type Tone = "green" | "blue" | "amber" | "rose" | "violet" | "slate";

const toneStyles: Record<Tone, string> = {
  green: "bg-[#F0FDF4] text-[#16852B]",
  blue: "bg-sky-50 text-sky-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  violet: "bg-violet-50 text-violet-600",
  slate: "bg-slate-100 text-slate-600",
};

export type StatItem = {
  title: string;
  value: string;
  description: string;
  change?: string;
  positive?: boolean | null;
  icon: LucideIcon;
  tone?: Tone;
};

export function StatCard({ stat, index }: { stat: StatItem; index: number }) {
  const Icon = stat.icon;
  const tone = stat.tone ?? "green";

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors hover:border-[#16852B]/30 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500">
            {stat.title}
          </p>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">
            {stat.value}
          </p>
        </div>

        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone]}`}
        >
          <Icon size={21} strokeWidth={2} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {stat.change && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
              stat.positive === false
                ? "bg-rose-50 text-rose-600"
                : stat.positive === null
                  ? "bg-amber-50 text-amber-700"
                  : "bg-[#F0FDF4] text-[#16852B]"
            }`}
          >
            {stat.positive === false ? (
              <ArrowDownRight size={12} />
            ) : stat.positive === null ? null : (
              <ArrowUpRight size={12} />
            )}
            {stat.change}
          </span>
        )}
        <span className="truncate text-xs text-slate-400">
          {stat.description}
        </span>
      </div>
    </motion.div>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = "",
  badge,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  badge?: ReactNode;
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
            {badge}
          </div>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function SectionLink({
  href,
  label = "View All",
}: {
  href: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#16852B] transition hover:bg-[#F0FDF4]"
    >
      {label}
      <ArrowRight size={14} />
    </Link>
  );
}

const statusStyles: Record<string, string> = {
  delivered: "bg-[#F0FDF4] text-[#16852B] ring-[#16852B]/15",
  completed: "bg-[#F0FDF4] text-[#16852B] ring-[#16852B]/15",
  approved: "bg-[#F0FDF4] text-[#16852B] ring-[#16852B]/15",
  active: "bg-[#F0FDF4] text-[#16852B] ring-[#16852B]/15",
  paid: "bg-[#F0FDF4] text-[#16852B] ring-[#16852B]/15",
  processing: "bg-sky-50 text-sky-700 ring-sky-600/15",
  shipped: "bg-sky-50 text-sky-700 ring-sky-600/15",
  "on the way": "bg-sky-50 text-sky-700 ring-sky-600/15",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/15",
  "low stock": "bg-amber-50 text-amber-700 ring-amber-600/15",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-600/15",
  rejected: "bg-rose-50 text-rose-700 ring-rose-600/15",
  "out of stock": "bg-rose-50 text-rose-700 ring-rose-600/15",
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  const classes =
    statusStyles[key] ?? "bg-slate-100 text-slate-600 ring-slate-500/15";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${classes}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function SegmentTabs<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1"
    >
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              active
                ? "bg-white text-[#16852B] shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export function Avatar({
  name,
  image,
  size = "md",
}: {
  name: string;
  image?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const sizes = {
    sm: "size-8 text-[11px]",
    md: "size-10 text-xs",
    lg: "size-11 text-sm",
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F0FDF4] font-bold text-[#16852B] ring-1 ring-[#16852B]/15 ${sizes[size]}`}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name} className="size-full object-cover" />
      ) : (
        initials || "GB"
      )}
    </div>
  );
}

export function ChartTooltip({
  active,
  payload,
  label,
  prefix = "",
  suffix = "",
}: {
  active?: boolean;
  payload?: Array<{
    name?: string | number;
    value?: number | string;
    color?: string;
    dataKey?: string | number;
  }>;
  label?: string | number;
  prefix?: string;
  suffix?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      {label !== undefined && (
        <p className="mb-1.5 text-xs font-bold text-slate-900">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div
            key={`${String(entry.dataKey ?? entry.name ?? index)}`}
            className="flex items-center gap-2 text-xs"
          >
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: entry.color ?? "#16852B" }}
            />
            <span className="capitalize text-slate-500">{entry.name}</span>
            <span className="ml-2 font-bold text-slate-900">
              {prefix}
              {typeof entry.value === "number"
                ? entry.value.toLocaleString()
                : entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-100 ${className}`}
      aria-hidden="true"
    />
  );
}

export function DashboardContentSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading dashboard">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-9 w-36" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200/80 bg-white p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-full space-y-3">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-28" />
              </div>
              <Skeleton className="size-11 rounded-xl" />
            </div>
            <Skeleton className="mt-5 h-3 w-36" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200/80 bg-white p-6"
          >
            <Skeleton className="h-5 w-44" />
            <Skeleton className="mt-2 h-3 w-60" />
            <Skeleton className="mt-6 h-56 w-full" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <Skeleton className="h-5 w-40" />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title = "Nothing to show yet",
  description = "Data will appear here once it is connected.",
  icon: Icon = Inbox,
  action,
}: {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon size={22} />
      </div>
      <p className="mt-4 text-sm font-bold text-slate-800">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load this section",
  description = "Please try again or check your connection.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <CircleAlert size={22} />
      </div>
      <p className="mt-4 text-sm font-bold text-slate-800">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
        >
          <RefreshCw size={14} />
          Try Again
        </button>
      )}
    </div>
  );
}

export function ChartState({
  loading,
  error,
  isEmpty,
  onRetry,
  children,
}: {
  loading?: boolean;
  error?: string;
  isEmpty?: boolean;
  onRetry?: () => void;
  children: ReactNode;
}) {
  if (loading) {
    return (
      <div className="space-y-3 p-6" role="status" aria-label="Loading chart">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-52 w-full" />
      </div>
    );
  }

  if (error) {
    return <ErrorState description={error} onRetry={onRetry} />;
  }

  if (isEmpty) {
    return (
      <EmptyState
        title="No analytics data yet"
        description="Chart data will appear once the reporting API is connected."
      />
    );
  }

  return <>{children}</>;
}

export function ChartFrame({ children }: { children: ReactNode }) {
  return <div className="h-[260px] w-full px-2 pb-4 pt-3 sm:px-4">{children}</div>;
}

export function DemoDataBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-500">
      Demo data · API pending
    </span>
  );
}
