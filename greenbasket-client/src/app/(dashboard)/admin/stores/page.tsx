
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Store as StoreIcon,
  MapPin,
  Phone,
  Mail,
  Edit3,
  Trash2,
  Users,
  X,
  Loader2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  UserRoundCog,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useSession } from "@/lib/auth-client";

interface Manager {
  _id: string;
  name: string;
  email: string;
  role: string;
}

interface StoreData {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  address: string;
  phone: string;
  email?: string;
  isActive: boolean;
  managerId?: Manager | string | null;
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

const createSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AdminStoresPage() {
  const { data: session, isPending } = useSession();

  const [stores, setStores] = useState<StoreData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreData | null>(null);
  const [form, setForm] = useState<StoreForm>(initialForm);
  const [saving, setSaving] = useState(false);

  const [assignTarget, setAssignTarget] = useState<StoreData | null>(null);
  const [managerId, setManagerId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const [deactivateTarget, setDeactivateTarget] =
    useState<StoreData | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const isAdmin = session?.user?.role === "admin";

  const fetchStores = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await api.get("/stores");
      setStores(response.data.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load stores.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!isAdmin) {
      setLoading(false);
      return;
    }

    fetchStores();
  }, [isPending, isAdmin, fetchStores]);

  const filteredStores = stores.filter((store) => {
    const query = search.toLowerCase().trim();

    return (
      store.name.toLowerCase().includes(query) ||
      store.slug.toLowerCase().includes(query) ||
      store.address.toLowerCase().includes(query)
    );
  });

  const stats = {
    total: stores.length,
    active: stores.filter((store) => store.isActive).length,
    inactive: stores.filter((store) => !store.isActive).length,
    assigned: stores.filter((store) => Boolean(store.managerId)).length,
  };

  const openCreateModal = () => {
    setEditingStore(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditModal = (store: StoreData) => {
    setEditingStore(store);
    setForm({
      name: store.name,
      slug: store.slug,
      description: store.description || "",
      logo: store.logo || "",
      address: store.address,
      phone: store.phone,
      email: store.email || "",
    });
    setShowForm(true);
  };

  const handleFormChange = (
    field: keyof StoreForm,
    value: string,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "name" && !editingStore
        ? { slug: createSlug(value) }
        : {}),
    }));
  };

  const handleSaveStore = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.slug.trim() ||
      !form.address.trim() ||
      !form.phone.trim()
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      logo: form.logo.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
    };

    try {
      if (editingStore) {
        await api.patch(`/stores/${editingStore._id}`, payload);
        toast.success("Store updated successfully.");
      } else {
        await api.post("/stores", payload);
        toast.success("New store created successfully.");
      }

      setShowForm(false);
      setEditingStore(null);
      setForm(initialForm);
      await fetchStores(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save store.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAssignManager = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!assignTarget || !managerId.trim()) {
      toast.error("Please enter a valid manager ID.");
      return;
    }

    setAssigning(true);

    try {
      await api.patch(`/stores/${assignTarget._id}/manager`, {
        managerId: managerId.trim(),
      });

      toast.success("Manager assigned successfully.");
      setAssignTarget(null);
      setManagerId("");
      await fetchStores(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to assign manager.",
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;

    setDeactivating(true);

    try {
      await api.patch(`/stores/${deactivateTarget._id}/deactivate`);

      toast.success("Store deactivated successfully.");
      setDeactivateTarget(null);
      await fetchStores(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to deactivate store.",
      );
    } finally {
      setDeactivating(false);
    }
  };

  const getManagerName = (store: StoreData) => {
    if (!store.managerId) return null;

    if (typeof store.managerId === "object") {
      return store.managerId.name;
    }

    return "Manager assigned";
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-green-700" />
          <p className="mt-3 text-sm text-gray-500">Loading stores...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-5">
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-xl font-bold text-gray-900">
            Access Restricted
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Only administrators can manage stores.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
              ADMIN PANEL
            </span>

            <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Store Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Create stores, manage locations and assign store managers.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => fetchStores(true)}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800"
            >
              <Plus size={19} />
              Create Store
            </button>
          </div>
        </div>

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Stores",
              value: stats.total,
              icon: StoreIcon,
              color: "bg-blue-50 text-blue-700",
            },
            {
              label: "Active Stores",
              value: stats.active,
              icon: CheckCircle2,
              color: "bg-green-50 text-green-700",
            },
            {
              label: "Inactive Stores",
              value: stats.inactive,
              icon: XCircle,
              color: "bg-red-50 text-red-700",
            },
            {
              label: "Assigned Managers",
              value: stats.assigned,
              icon: Users,
              color: "bg-purple-50 text-purple-700",
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {item.label}
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900">
                      {item.value}
                    </p>
                  </div>

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon size={23} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by store name, slug or address..."
              className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
            />
          </div>
        </div>

        {filteredStores.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-700">
              <StoreIcon size={30} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              {stores.length === 0 ? "No Stores Yet" : "No Stores Found"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {stores.length === 0
                ? "Create your first store. After creating it, you can assign a manager to manage its products and orders."
                : "Try searching with another store name or address."}
            </p>

            {stores.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white hover:bg-green-800"
              >
                <Plus size={18} />
                Create First Store
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {filteredStores.map((store, index) => (
              <motion.div
                key={store._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3 border-b border-gray-100 p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-green-50 text-green-700">
                      {store.logo ? (
                        <img
                          src={store.logo}
                          alt={store.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <StoreIcon size={25} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold text-gray-900">
                        {store.name}
                      </h3>
                      <p className="mt-1 truncate text-xs text-gray-400">
                        {store.slug}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                      store.isActive
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {store.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-3 p-5">
                  {store.description && (
                    <p className="text-sm leading-6 text-gray-500">
                      {store.description}
                    </p>
                  )}

                  <div className="flex items-start gap-3 text-sm text-gray-600">
                    <MapPin
                      size={17}
                      className="mt-0.5 shrink-0 text-green-700"
                    />
                    <span>{store.address}</span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Phone size={16} className="text-green-700" />
                    {store.phone}
                  </div>

                  {store.email && (
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <Mail size={16} className="text-green-700" />
                      {store.email}
                    </div>
                  )}

                  <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-700">
                      <UserRoundCog size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-400">Store Manager</p>
                      <p className="truncate text-sm font-semibold text-gray-800">
                        {getManagerName(store) || "No manager assigned"}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!store.isActive}
                      onClick={() => {
                        setAssignTarget(store);
                        setManagerId("");
                      }}
                      className="shrink-0 rounded-lg border border-purple-100 bg-white px-3 py-2 text-xs font-bold text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {store.managerId ? "Change" : "Assign"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4">
                  <span className="text-xs text-gray-400">
                    ID: {store._id}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(store)}
                      className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-green-200 hover:text-green-700"
                    >
                      <Edit3 size={14} />
                      Edit
                    </button>

                    {store.isActive && (
                      <button
                        type="button"
                        onClick={() => setDeactivateTarget(store)}
                        className="flex items-center gap-2 rounded-lg border border-red-100 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        Deactivate
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingStore ? "Edit Store" : "Create New Store"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter the store information below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveStore} className="p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Store Name *
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(event) =>
                        handleFormChange("name", event.target.value)
                      }
                      placeholder="GreenBasket Dhaka"
                      className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Store Slug *
                    </label>
                    <input
                      required
                      value={form.slug}
                      onChange={(event) =>
                        handleFormChange("slug", event.target.value)
                      }
                      placeholder="greenbasket-dhaka"
                      className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(event) =>
                        handleFormChange("description", event.target.value)
                      }
                      placeholder="Describe your store..."
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Store Logo URL
                    </label>
                    <input
                      value={form.logo}
                      onChange={(event) =>
                        handleFormChange("logo", event.target.value)
                      }
                      placeholder="https://example.com/store-logo.png"
                      className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Store Address *
                    </label>
                    <input
                      required
                      value={form.address}
                      onChange={(event) =>
                        handleFormChange("address", event.target.value)
                      }
                      placeholder="Enter full store address"
                      className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Phone *
                    </label>
                    <input
                      required
                      value={form.phone}
                      onChange={(event) =>
                        handleFormChange("phone", event.target.value)
                      }
                      placeholder="01XXXXXXXXX"
                      className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        handleFormChange("email", event.target.value)
                      }
                      placeholder="store@example.com"
                      className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-50"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-bold text-white hover:bg-green-800 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Plus size={17} />
                    )}
                    {editingStore ? "Save Changes" : "Create Store"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {assignTarget && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                  <UserRoundCog size={23} />
                </div>

                <button
                  type="button"
                  onClick={() => setAssignTarget(null)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                >
                  <X size={19} />
                </button>
              </div>

              <h2 className="mt-5 text-xl font-bold text-gray-900">
                Assign Store Manager
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Enter the ID of an approved manager from your Store Managers
                section.
              </p>

              <p className="mt-3 rounded-xl bg-gray-50 p-3 text-sm font-semibold text-gray-700">
                Store: {assignTarget.name}
              </p>

              <form onSubmit={handleAssignManager} className="mt-5">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Manager User ID
                </label>

                <input
                  required
                  value={managerId}
                  onChange={(event) => setManagerId(event.target.value)}
                  placeholder="Paste manager ID here"
                  className="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-purple-600 focus:ring-4 focus:ring-purple-50"
                />

                <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setAssignTarget(null)}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={assigning}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-bold text-white hover:bg-purple-800 disabled:opacity-60"
                  >
                    {assigning && (
                      <Loader2 size={17} className="animate-spin" />
                    )}
                    Assign Manager
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {deactivateTarget && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={23} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-gray-900">
                Deactivate Store?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Are you sure you want to deactivate{" "}
                <strong className="text-gray-800">
                  {deactivateTarget.name}
                </strong>
                ?
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setDeactivateTarget(null)}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDeactivate}
                  disabled={deactivating}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deactivating && (
                    <Loader2 size={17} className="animate-spin" />
                  )}
                  Deactivate Store
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
