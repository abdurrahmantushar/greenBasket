"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/axios";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Store,
  X,
  XCircle,
} from "lucide-react";

interface StoreRequest {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  address: string;
  phone: string;
  email?: string;
  approvalStatus: "pending" | "approved" | "rejected" | "suspended";
  rejectionReason?: string;
  managerId?: {
    _id: string;
    name: string;
    email: string;
  } | null;
  createdAt?: string;
}

export default function AdminStoreRequestsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isAdmin = session?.user?.role === "admin";

  const [requests, setRequests] = useState<StoreRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedStore, setSelectedStore] = useState<StoreRequest | null>(null);
  const [rejectingStore, setRejectingStore] = useState<StoreRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchRequests = useCallback(async () => {
    if (isPending || !isAdmin) return;

    try {
      setLoading(true);
      const response = await api.get("/stores/pending");
      setRequests(response.data.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load store requests",
      );
    } finally {
      setLoading(false);
    }
  }, [isPending, isAdmin]);

  useEffect(() => {
    if (isPending) return;

    if (!session || !isAdmin) {
      router.replace("/");
      return;
    }

    void fetchRequests();
  }, [session, isPending, isAdmin, router, fetchRequests]);

  const handleApprove = async (store: StoreRequest) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      `Are you sure you want to approve "${store.name}"?`,
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      await api.patch(`/stores/${store._id}/approve`);
      toast.success(`${store.name} has been approved`);
      setSelectedStore(null);
      await fetchRequests();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to approve store",
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!isAdmin || !rejectingStore) return;

    const reason = rejectionReason.trim();

    if (reason.length < 5) {
      toast.error("Rejection reason must be at least 5 characters");
      return;
    }

    try {
      setProcessing(true);

      await api.patch(`/stores/${rejectingStore._id}/reject`, {
        reason,
      });

      toast.success(`${rejectingStore.name} request rejected`);
      setRejectingStore(null);
      setSelectedStore(null);
      setRejectionReason("");
      await fetchRequests();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to reject store",
      );
    } finally {
      setProcessing(false);
    }
  };

  const filteredRequests = requests.filter((store) => {
    const value = search.toLowerCase();

    return (
      store.name.toLowerCase().includes(value) ||
      store.slug.toLowerCase().includes(value) ||
      store.address.toLowerCase().includes(value) ||
      store.managerId?.name?.toLowerCase().includes(value) ||
      store.managerId?.email?.toLowerCase().includes(value)
    );
  });

  if (isPending || !session || !isAdmin) {
    return null;
  }
  return (
    <div className="mx-auto max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-green-700">
            ADMIN DASHBOARD
          </p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
            Store Requests
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Review and approve store applications submitted by managers.
          </p>
        </div>

        <button
          onClick={() => void fetchRequests()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Requests</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {requests.length}
              </h2>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Awaiting Review</p>
              <h2 className="mt-2 text-3xl font-bold text-amber-600">
                {requests.length}
              </h2>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <Store size={25} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search store or manager..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-60 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center">
          <Store className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          <h2 className="text-lg font-bold text-gray-900">
            {search ? "No matching requests" : "No Pending Requests"}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {search
              ? "Try searching with another keyword."
              : "New manager store applications will appear here."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredRequests.map((store) => (
            <motion.div
              key={store._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-green-50">
                    {store.logo ? (
                      <img
                        src={store.logo}
                        alt={store.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Store className="h-7 w-7 text-green-700" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-gray-900">
                      {store.name}
                    </h2>
                    <p className="truncate text-sm text-gray-500">
                      {store.slug}
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                  <Clock size={13} />
                  Pending
                </span>
              </div>

              <div className="mt-5 space-y-3 text-sm text-gray-600">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                  <span>{store.address}</span>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-green-700" />
                  <span>{store.phone}</span>
                </div>

                {store.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-green-700" />
                    <span className="break-all">{store.email}</span>
                  </div>
                )}
              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Submitted By
                </p>
                <p className="mt-2 text-sm font-semibold text-gray-800">
                  {store.managerId?.name || "Manager information unavailable"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {store.managerId?.email || "No manager email"}
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <button
                  onClick={() => setSelectedStore(store)}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  View Details
                </button>

                <button
                  onClick={() => void handleApprove(store)}
                  disabled={processing}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
                >
                  <CheckCircle2 size={16} />
                  Approve
                </button>

                <button
                  onClick={() => setRejectingStore(store)}
                  disabled={processing}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle size={16} />
                  Reject
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {selectedStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Store Details
              </h2>
              <button
                onClick={() => setSelectedStore(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs text-gray-400">Store Name</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selectedStore.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Slug</p>
                <p className="mt-1 text-sm text-gray-700">
                  {selectedStore.slug}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Description</p>
                <p className="mt-1 text-sm leading-6 text-gray-700">
                  {selectedStore.description || "No description provided"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Address</p>
                <p className="mt-1 text-sm text-gray-700">
                  {selectedStore.address}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Submitted Date</p>
                <p className="mt-1 text-sm text-gray-700">
                  {selectedStore.createdAt
                    ? new Date(selectedStore.createdAt).toLocaleString()
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => void handleApprove(selectedStore)}
                disabled={processing}
                className="flex-1 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                Approve Store
              </button>
              <button
                onClick={() => setRejectingStore(selectedStore)}
                disabled={processing}
                className="flex-1 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Reject Store
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectingStore && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                Reject Store Request
              </h2>
              <button
                onClick={() => {
                  setRejectingStore(null);
                  setRejectionReason("");
                }}
                disabled={processing}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Provide a reason for rejecting {rejectingStore.name}.
            </p>

            <textarea
              rows={4}
              minLength={5}
              maxLength={500}
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              placeholder="Write the rejection reason..."
              className="mt-5 w-full resize-none rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => {
                  setRejectingStore(null);
                  setRejectionReason("");
                }}
                disabled={processing}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={() => void handleReject()}
                disabled={processing || rejectionReason.trim().length < 5}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processing ? "Processing..." : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
