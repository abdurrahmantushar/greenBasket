
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/axios";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Store,
  XCircle,
} from "lucide-react";

type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

interface StoreData {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  address: string;
  phone: string;
  email?: string;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const statusConfig: Record<
  ApprovalStatus,
  {
    label: string;
    description: string;
    icon: typeof Clock;
    color: string;
  }
> = {
  pending: {
    label: "Pending Approval",
    description: "Your store request is waiting for admin review.",
    icon: Clock,
    color: "border-amber-200 bg-amber-50 text-amber-700",
  },
  approved: {
    label: "Approved",
    description: "Your store has been approved and is ready to operate.",
    icon: CheckCircle2,
    color: "border-green-200 bg-green-50 text-green-700",
  },
  rejected: {
    label: "Rejected",
    description: "Your store request was rejected by the administrator.",
    icon: XCircle,
    color: "border-red-200 bg-red-50 text-red-700",
  },
  suspended: {
    label: "Suspended",
    description: "Your store is currently suspended. Contact the administrator.",
    icon: AlertCircle,
    color: "border-gray-200 bg-gray-100 text-gray-700",
  },
};

export default function ManagerMyStorePage() {
  const { data: session, isPending: sessionLoading } = useSession();

  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyStore = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/stores/my-store");
      setStore(response.data.data as StoreData);
    } catch (err) {
      setStore(null);
      setError(
        err instanceof Error ? err.message : "Unable to load your store",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionLoading && session?.user?.role === "manager") {
      void fetchMyStore();
    } else if (!sessionLoading) {
      setLoading(false);
    }
  }, [sessionLoading, session, fetchMyStore]);

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
      </div>
    );
  }

  if (session?.user?.role !== "manager") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-5">
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
          <h2 className="text-xl font-bold text-gray-900">
            Access Restricted
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Only managers can access this page.
          </p>
        </div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center p-5">
        <div className="w-full rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <Store className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          <h2 className="text-xl font-bold text-gray-900">
            No Store Found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {error || "You haven't submitted a store request yet."}
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => void fetchMyStore()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <Link
              href="/manager/store-request"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              Submit Store Request
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const status = statusConfig[store.approvalStatus];
  const StatusIcon = status.icon;

  return (
    <div className="mx-auto max-w-6xl space-y-7 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-green-700">
            MANAGER DASHBOARD
          </p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
            My Store
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            View your store information and application status.
          </p>
        </div>

        <button
          onClick={() => void fetchMyStore()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl border p-5 sm:p-6 ${status.color}`}
      >
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-white/80 p-3">
            <StatusIcon size={25} />
          </div>

          <div className="flex-1">
            <h2 className="text-lg font-bold">{status.label}</h2>
            <p className="mt-1 text-sm">{status.description}</p>
          </div>
        </div>

        {store.approvalStatus === "rejected" &&
          store.rejectionReason && (
            <div className="mt-5 rounded-xl border border-red-200 bg-white/80 p-4">
              <h3 className="text-sm font-bold">Admin Feedback</h3>
              <p className="mt-1 text-sm">{store.rejectionReason}</p>
              <Link
                href="/manager/store-request"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"
              >
                Submit a New Request
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-green-50">
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={store.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Store size={38} className="text-green-700" />
              )}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {store.name}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                /{store.slug}
              </p>
              <span className="mt-3 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                {store.isActive ? "Active Store" : "Inactive Store"}
              </span>
            </div>
          </div>

          <div className="my-6 border-t border-gray-100" />

          <h3 className="font-bold text-gray-900">Store Information</h3>

          <div className="mt-5 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
              <div>
                <p className="text-xs font-medium text-gray-400">
                  Store Address
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {store.address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
              <div>
                <p className="text-xs font-medium text-gray-400">
                  Phone Number
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {store.phone}
                </p>
              </div>
            </div>

            {store.email && (
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    Email Address
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {store.email}
                  </p>
                </div>
              </div>
            )}
          </div>

          {store.description && (
            <>
              <div className="my-6 border-t border-gray-100" />
              <h3 className="font-bold text-gray-900">About Store</h3>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                {store.description}
              </p>
            </>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <h3 className="font-bold text-gray-900">Store Overview</h3>

          <div className="mt-5 space-y-5">
            <div>
              <p className="text-xs font-medium text-gray-400">
                Application ID
              </p>
              <p className="mt-1 break-all text-sm font-medium text-gray-700">
                {store._id}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400">
                Application Date
              </p>
              <div className="mt-1 flex items-center gap-2 text-sm text-gray-700">
                <CalendarDays size={16} className="text-green-700" />
                {store.createdAt
                  ? new Date(store.createdAt).toLocaleDateString()
                  : "N/A"}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400">
                Last Updated
              </p>
              <div className="mt-1 flex items-center gap-2 text-sm text-gray-700">
                <CalendarDays size={16} className="text-green-700" />
                {store.updatedAt
                  ? new Date(store.updatedAt).toLocaleDateString()
                  : "N/A"}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400">
                Approval Status
              </p>
              <p className="mt-1 text-sm font-semibold capitalize text-gray-800">
                {store.approvalStatus}
              </p>
            </div>
          </div>

          {store.approvalStatus === "approved" && store.isActive && (
            <Link
              href="/manager/products"
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
            >
              Manage Products
              <ArrowRight size={17} />
            </Link>
          )}

          {store.approvalStatus === "pending" && (
            <div className="mt-7 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              Your store will become available after admin approval.
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
