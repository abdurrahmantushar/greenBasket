
"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/axios";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Store,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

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
}

interface StoreForm {
  name: string;
  slug: string;
  description: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
}

const initialForm: StoreForm = {
  name: "",
  slug: "",
  description: "",
  logo: "",
  address: "",
  phone: "",
  email: "",
};

const statusConfig: Record<
  ApprovalStatus,
  { label: string; description: string; color: string; icon: typeof Clock }
> = {
  pending: {
    label: "Pending Approval",
    description: "Your store request is waiting for administrator approval.",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  approved: {
    label: "Approved",
    description: "Your store is approved. You can now manage your products.",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Request Rejected",
    description: "Your store request was rejected by the administrator.",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },
  suspended: {
    label: "Store Suspended",
    description: "Your store has been suspended. Contact the administrator.",
    color: "bg-gray-100 text-gray-700 border-gray-200",
    icon: AlertCircle,
  },
};

export default function ManagerStoreRequestPage() {
  const { data: session, isPending: sessionLoading } = useSession();

  const [store, setStore] = useState<StoreData | null>(null);
  const [form, setForm] = useState<StoreForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");

  const isManager = session?.user?.role === "manager";

  const fetchMyStore = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await api.get("/stores/my-store");
      const storeData = response.data.data as StoreData;

      setStore(storeData);
      setForm({
        name: storeData.name || "",
        slug: storeData.slug || "",
        description: storeData.description || "",
        logo: storeData.logo || "",
        address: storeData.address || "",
        phone: storeData.phone || "",
        email: storeData.email || "",
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load store";

      if (message.toLowerCase().includes("not submitted")) {
        setStore(null);
        setForm(initialForm);
      } else {
        setLoadError(message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionLoading && isManager) {
      void fetchMyStore();
    } else if (!sessionLoading && session?.user) {
      setLoading(false);
    }
  }, [sessionLoading, isManager, session, fetchMyStore]);

  const handleNameChange = (value: string) => {
    setForm((previous) => ({
      ...previous,
      name: value,
      slug: value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.slug.length < 2) {
      toast.error("Please enter a valid store name");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/stores", {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim() || undefined,
        logo: form.logo.trim() || undefined,
        address: form.address.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
      });

      toast.success("Store request submitted successfully!");
      await fetchMyStore();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit store request",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
      </div>
    );
  }

  if (!session?.user || !isManager) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-5">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h2 className="text-xl font-bold text-gray-900">
            Access Restricted
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Only approved managers can access this page.
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl p-5">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <AlertCircle className="mb-3 h-8 w-8 text-red-600" />
          <h2 className="font-bold text-red-800">Unable to load store</h2>
          <p className="mt-2 text-sm text-red-700">{loadError}</p>
          <button
            onClick={() => void fetchMyStore()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const canSubmitRequest =
    !store || store.approvalStatus === "rejected";

  const currentStatus = store
    ? statusConfig[store.approvalStatus]
    : null;

  const StatusIcon = currentStatus?.icon;

  return (
    <div className="mx-auto max-w-6xl space-y-7 p-4 sm:p-6 lg:p-8">
      <div>
        <p className="text-sm font-semibold text-green-700">
          MANAGER DASHBOARD
        </p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          Store Management
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Submit your store for approval and manage your store application.
        </p>
      </div>

      {store && currentStatus && StatusIcon && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border p-5 sm:p-6 ${currentStatus.color}`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-white/70 p-3">
                <StatusIcon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold">
                  {currentStatus.label}
                </h2>
                <p className="mt-1 text-sm opacity-90">
                  {currentStatus.description}
                </p>
              </div>
            </div>

            {store.approvalStatus === "approved" && (
              <span className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-green-700">
                <CheckCircle2 size={17} />
                Store Active
              </span>
            )}
          </div>

          {store.approvalStatus === "rejected" &&
            store.rejectionReason && (
              <div className="mt-5 rounded-xl border border-red-200 bg-white/70 p-4">
                <p className="text-sm font-bold">Admin Feedback</p>
                <p className="mt-1 text-sm">
                  {store.rejectionReason}
                </p>
              </div>
            )}

          {store.approvalStatus === "approved" && (
            <a
              href="/manager/products"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
            >
              Manage Products
              <ArrowRight size={17} />
            </a>
          )}
        </motion.div>
      )}

      {store && !canSubmitRequest && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3">
                <Store className="h-6 w-6 text-green-700" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">
                  {store.name}
                </h2>
                <p className="text-sm text-gray-500">
                  {store.slug}
                </p>
              </div>
            </div>

            {store.description && (
              <p className="mb-5 text-sm leading-6 text-gray-600">
                {store.description}
              </p>
            )}

            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                <span>{store.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-green-700" />
                <span>{store.phone}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-gray-900">Application Details</h3>
            <div className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Store Name</span>
                <span className="font-medium text-gray-800">
                  {store.name}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Application Date</span>
                <span className="font-medium text-gray-800">
                  {store.createdAt
                    ? new Date(store.createdAt).toLocaleDateString()
                    : "N/A"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Approval</span>
                <span className="font-semibold capitalize text-gray-800">
                  {store.approvalStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {canSubmitRequest && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
        >
          <div className="border-b border-gray-100 bg-green-50/70 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-100 p-3">
                <Store className="h-6 w-6 text-green-700" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {store ? "Submit a New Store Request" : "Create Your Store"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {store
                    ? "Update your store information and submit a new application."
                    : "Fill in your store details to request administrator approval."}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-7">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Name *
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="Enter your store name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Slug *
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={form.slug}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      slug: event.target.value.toLowerCase(),
                    }))
                  }
                  placeholder="your-store-name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Description
                </label>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={form.description}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe your grocery store..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Logo URL
                </label>
                <div className="relative">
                  <Upload className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="url"
                    value={form.logo}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        logo: event.target.value,
                      }))
                    }
                    placeholder="https://example.com/logo.png"
                    className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Phone Number *
                </label>
                <input
                  required
                  minLength={7}
                  maxLength={20}
                  value={form.phone}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      phone: event.target.value,
                    }))
                  }
                  placeholder="+8801XXXXXXXXX"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      email: event.target.value,
                    }))
                  }
                  placeholder="store@example.com"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Address *
                </label>
                <input
                  required
                  minLength={5}
                  maxLength={300}
                  value={form.address}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      address: event.target.value,
                    }))
                  }
                  placeholder="Enter complete store address"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-sm font-bold text-amber-800">
                    Admin Approval Required
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-700">
                    Your store will remain inactive until an administrator
                    reviews and approves your request. You cannot manage
                    products before approval.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setForm(initialForm)}
                disabled={submitting}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Reset Form
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Store Request"}
                {!submitting && <ArrowRight size={17} />}
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
}
