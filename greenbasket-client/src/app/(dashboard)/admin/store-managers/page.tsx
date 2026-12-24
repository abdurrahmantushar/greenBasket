"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  Users,
  Store,
  UserRoundCheck,
  Clock3,
  RefreshCw,
  MapPin,
  Mail,
  Phone,
  Building2,
  AlertCircle,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useSession } from "@/lib/auth-client";

type StoreInfo = {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  address: string;
  phone: string;
  approvalStatus: "pending" | "approved" | "rejected" | "suspended";
  isActive: boolean;
};

type Manager = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  assignedStore: StoreInfo | null;
};

const statusStyles: Record<string, string> = {
  approved: "bg-green-50 text-green-700",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-red-50 text-red-700",
  suspended: "bg-slate-100 text-slate-600",
};

export default function StoreManagersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isAdmin = session?.user?.role === "admin";

  const [managers, setManagers] = useState<Manager[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedManager, setSelectedManager] = useState<Manager | null>(null);
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const fetchManagers = useCallback(async () => {
    if (isPending || !isAdmin) return;

    try {
      setLoading(true);
      const response = await api.get("/users/managers");
      setManagers(response.data.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load managers",
      );
    } finally {
      setLoading(false);
    }
  }, [isPending, isAdmin]);

  const fetchStores = async () => {
    if (isPending || !isAdmin) return;

    try {
      const response = await api.get("/stores");
      setStores(response.data.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load stores",
      );
    }
  };

  useEffect(() => {
    if (isPending) return;

    if (!session || !isAdmin) {
      router.replace("/");
      return;
    }

    void fetchManagers();
  }, [session, isPending, isAdmin, router, fetchManagers]);

  const filteredManagers = useMemo(() => {
    return managers.filter((manager) => {
      const searchMatch =
        manager.name.toLowerCase().includes(search.toLowerCase()) ||
        manager.email.toLowerCase().includes(search.toLowerCase()) ||
        manager.assignedStore?.name.toLowerCase().includes(search.toLowerCase());

      const storeStatus = manager.assignedStore?.approvalStatus || "unassigned";

      const statusMatch =
        statusFilter === "all" ||
        (statusFilter === "unassigned"
          ? !manager.assignedStore
          : storeStatus === statusFilter);

      return searchMatch && statusMatch;
    });
  }, [managers, search, statusFilter]);

  const stats = useMemo(
    () => [
      {
        label: "Total Managers",
        value: managers.length,
        icon: Users,
        color: "text-blue-600",
        bg: "bg-blue-50",
      },
      {
        label: "Assigned Managers",
        value: managers.filter((manager) => manager.assignedStore).length,
        icon: UserRoundCheck,
        color: "text-green-600",
        bg: "bg-green-50",
      },
      {
        label: "Pending Stores",
        value: managers.filter(
          (manager) => manager.assignedStore?.approvalStatus === "pending",
        ).length,
        icon: Clock3,
        color: "text-amber-600",
        bg: "bg-amber-50",
      },
      {
        label: "Unassigned",
        value: managers.filter((manager) => !manager.assignedStore).length,
        icon: Store,
        color: "text-purple-600",
        bg: "bg-purple-50",
      },
    ],
    [managers],
  );

  const openAssignModal = async (manager: Manager) => {
    if (!isAdmin) return;

    setSelectedManager(manager);
    setSelectedStoreId(manager.assignedStore?._id || "");
    await fetchStores();
  };

  const handleAssignStore = async () => {
    if (!isAdmin) return;

    if (!selectedManager || !selectedStoreId) {
      toast.error("Please select a store");
      return;
    }

    try {
      setAssigning(true);

      await api.patch(`/stores/${selectedStoreId}/manager`, {
        managerId: selectedManager._id,
      });

      toast.success("Manager assigned successfully");
      setSelectedManager(null);
      await fetchManagers();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to assign manager",
      );
    } finally {
      setAssigning(false);
    }
  };

  if (isPending || !session || !isAdmin) {
    return null;
  }


  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Store Managers
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage store managers and their store assignments.
          </p>
        </div>

        <button
          onClick={fetchManagers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {stat.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                    {stat.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search manager, email or store..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#16852B] focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none focus:border-[#16852B]"
          >
            <option value="all">All Managers</option>
            <option value="approved">Approved Stores</option>
            <option value="pending">Pending Stores</option>
            <option value="rejected">Rejected Stores</option>
            <option value="suspended">Suspended Stores</option>
            <option value="unassigned">Unassigned</option>
          </select>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">
            Manager Directory
          </h2>
          <span className="text-xs font-semibold text-slate-400">
            {filteredManagers.length} managers
          </span>
        </div>

        {loading ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filteredManagers.length === 0 ? (
          <div className="py-16 text-center">
            <Users size={38} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-bold text-slate-800">
              No managers found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            {filteredManagers.map((manager, index) => (
              <motion.div
                key={manager._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-[#16852B]/30 hover:shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {manager.image ? (
                      <Image
                        src={manager.image}
                        alt={manager.name}
                        width={48}
                        height={48}
                        unoptimized
                        className="size-12 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] font-extrabold text-[#16852B]">
                        {manager.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-extrabold text-slate-900">
                        {manager.name}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-500">
                        <Mail size={13} />
                        {manager.email}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${manager.assignedStore
                      ? statusStyles[manager.assignedStore.approvalStatus]
                      : "bg-slate-100 text-slate-500"
                      }`}
                  >
                    {manager.assignedStore?.approvalStatus || "Unassigned"}
                  </span>
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-3.5">
                  {manager.assignedStore ? (
                    <>
                      <div className="flex items-center gap-2">
                        <Building2 size={16} className="text-[#16852B]" />
                        <p className="text-xs font-extrabold text-slate-800">
                          {manager.assignedStore.name}
                        </p>
                      </div>

                      <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
                        <MapPin size={14} className="mt-0.5 shrink-0" />
                        {manager.assignedStore.address}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                        <Phone size={13} />
                        {manager.assignedStore.phone}
                      </p>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <AlertCircle size={15} />
                      No store assigned yet
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] font-medium text-slate-400">
                    {manager.assignedStore?.isActive
                      ? "Store is active"
                      : "Store is not active"}
                  </span>

                  <button
                    onClick={() => openAssignModal(manager)}
                    className="rounded-lg bg-[#16852B] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#126D2B]"
                  >
                    {manager.assignedStore ? "Reassign Store" : "Assign Store"}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {selectedManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Assign Store
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Manager: {selectedManager.name}
                </p>
              </div>

              <button
                onClick={() => setSelectedManager(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-xs font-bold text-slate-700">
                Select Store
              </label>

              {stores.filter(
                (store) =>
                  store.approvalStatus === "approved" && store.isActive,
              ).length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No approved and active stores are available for assignment.
                  </p>
                )}

              <select
                value={selectedStoreId}
                onChange={(event) => setSelectedStoreId(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#16852B]"
              >
                <option value="">Choose a store</option>
                {stores
                  .filter(
                    (store) =>
                      store.approvalStatus === "approved" && store.isActive,
                  )
                  .map((store) => (
                    <option key={store._id} value={store._id}>
                      {store.name}
                    </option>
                  ))}
              </select>

              <p className="mt-2 text-[11px] text-slate-400">
                A manager can only be assigned to one active store.
              </p>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedManager(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleAssignStore}
                disabled={assigning || !selectedStoreId}
                className="flex-1 rounded-xl bg-[#16852B] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#126D2B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assigning ? "Assigning..." : "Confirm Assignment"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
