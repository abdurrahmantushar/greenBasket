"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Home,
  MapPin,
  MoreVertical,
  Pencil,
  Phone,
  Plus,
  Trash2,
  X,
  BriefcaseBusiness,
  MapPinned,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import {
  addressService,
  type Address as ApiAddress,
  type AddressInput,
  type AddressLabel,
} from "@/services/address.service";
import { useSession } from "@/lib/auth-client";

type Address = {
  id: string;
  label: "Home" | "Office" | "Other";
  name: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
};

const emptyForm = {
  label: "Home",
  name: "",
  phone: "",
  address: "",
  area: "",
  city: "",
  postalCode: "",
};

const mapAddress = (address: ApiAddress): Address => ({
  id: address._id,
  label:
    address.label === "office"
      ? "Office"
      : address.label === "other"
        ? "Other"
        : "Home",
  name: address.fullName,
  phone: address.phone,
  address: address.address,
  area: address.area,
  city: address.city,
  postalCode: address.postalCode,
  isDefault: address.isDefault,
});

const mapAddressInput = (
  form: typeof emptyForm,
): AddressInput => ({
  fullName: form.name.trim(),
  phone: form.phone.trim(),
  address: form.address.trim(),
  area: form.area.trim(),
  city: form.city.trim(),
  postalCode: form.postalCode.trim(),
  label: form.label.toLowerCase() as AddressLabel,
});

export default function CustomerAddressesPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isCustomer = session?.user?.role === "customer";

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchAddresses = useCallback(async () => {
    if (isPending || !isCustomer) return;

    try {
      setLoading(true);
      const result = await addressService.getAllAddresses();
      setAddresses(result.map(mapAddress));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load addresses",
      );
    } finally {
      setLoading(false);
    }
  }, [isPending, isCustomer]);

  useEffect(() => {
    if (isPending) return;

    if (!session || !isCustomer) {
      router.replace("/");
      return;
    }

    void fetchAddresses();
  }, [session, isPending, isCustomer, router, fetchAddresses]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (address: Address) => {
    setEditingId(address.id);
    setForm({
      label: address.label,
      name: address.name,
      phone: address.phone,
      address: address.address,
      area: address.area,
      city: address.city,
      postalCode: address.postalCode,
    });
    setActiveMenu(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isCustomer) return;

    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.area.trim() ||
      !form.city.trim() ||
      !form.postalCode.trim()
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setSubmitting(true);

      const payload = mapAddressInput(form);

      if (editingId) {
        await addressService.updateAddress(editingId, payload);
        toast.success("Address updated successfully");
      } else {
        await addressService.createAddress(payload);
        toast.success("Address added successfully");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      await fetchAddresses();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save address",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const setDefaultAddress = async (id: string) => {
    if (!isCustomer) return;

    try {
      setActionLoading(id);
      await addressService.setDefaultAddress(id);
      await fetchAddresses();
      setActiveMenu(null);
      toast.success("Default address updated");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update default address",
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteId || !isCustomer) return;

    try {
      setActionLoading(deleteId);
      await addressService.deleteAddress(deleteId);
      setDeleteId(null);
      setActiveMenu(null);
      await fetchAddresses();
      toast.success("Address deleted successfully");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete address",
      );
    } finally {
      setActionLoading(null);
    }
  };

  const getAddressIcon = (label: Address["label"]) => {
    if (label === "Office") return BriefcaseBusiness;
    if (label === "Other") return MapPinned;
    return Home;
  };

  if (isPending || !session || !isCustomer) {
    return null;
  }
  return (
    <div className="min-h-screen bg-[#F7FAF5] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/customer/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#16852B]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              My Addresses
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage your delivery addresses for a faster checkout.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#116d22]"
          >
            <Plus size={18} />
            Add New Address
          </button>
        </div>

        <div className="mb-7 rounded-2xl border border-green-100 bg-gradient-to-r from-green-50 to-white p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-[#16852B]">
              <MapPin size={23} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">
                Delivery made easier
              </h3>
              <p className="mt-1 text-sm leading-6 text-gray-600">
                Save your addresses and select your preferred delivery
                location during checkout.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-[#16852B]" />
          </div>
        ) : addresses.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {addresses.map((address) => {
                const AddressIcon = getAddressIcon(address.label);

                return (
                  <motion.div
                    key={address.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`relative rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
                      address.isDefault
                        ? "border-[#16852B]/40"
                        : "border-gray-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
                          <AddressIcon size={21} />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-gray-900">
                              {address.label}
                            </h3>

                            {address.isDefault && (
                              <span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#16852B]">
                                Default
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-xs text-gray-400">
                            Delivery address
                          </p>
                        </div>
                      </div>

                      <div className="relative">
                        <button
                          onClick={() =>
                            setActiveMenu(
                              activeMenu === address.id
                                ? null
                                : address.id,
                            )
                          }
                          className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                          aria-label="Address options"
                        >
                          <MoreVertical size={19} />
                        </button>

                        <AnimatePresence>
                          {activeMenu === address.id && (
                            <motion.div
                              initial={{ opacity: 0, y: -5, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -5, scale: 0.97 }}
                              className="absolute right-0 top-11 z-20 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-xl"
                            >
                              <button
                                onClick={() => openEditModal(address)}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-600 transition hover:bg-green-50 hover:text-[#16852B]"
                              >
                                <Pencil size={15} />
                                Edit Address
                              </button>

                              {!address.isDefault && (
                                <button
                                  onClick={() =>
                                    setDefaultAddress(address.id)
                                  }
                                  disabled={actionLoading === address.id}
                                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-600 transition hover:bg-green-50 hover:text-[#16852B] disabled:opacity-50"
                                >
                                  <Check size={15} />
                                  Set as Default
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  setDeleteId(address.id);
                                  setActiveMenu(null);
                                }}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-500 transition hover:bg-red-50"
                              >
                                <Trash2 size={15} />
                                Delete Address
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-gray-100 pt-5">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {address.name}
                        </p>
                        <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                          <Phone size={14} />
                          {address.phone}
                        </p>
                      </div>

                      <div className="flex items-start gap-2 text-sm leading-6 text-gray-600">
                        <MapPin
                          size={16}
                          className="mt-1 shrink-0 text-[#16852B]"
                        />
                        <p>
                          {address.address}, {address.area},{" "}
                          {address.city} - {address.postalCode}
                        </p>
                      </div>
                    </div>

                    {address.isDefault && (
                      <div className="mt-5 flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2.5 text-xs font-medium text-[#16852B]">
                        <CheckCircle2 size={15} />
                        This is your default delivery address
                      </div>
                    )}

                    {actionLoading === address.id && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/60">
                        <div className="h-7 w-7 animate-spin rounded-full border-3 border-green-100 border-t-[#16852B]" />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-[#16852B]">
              <MapPinned size={30} />
            </div>
            <h3 className="mt-5 text-lg font-bold text-gray-900">
              No addresses saved yet
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Add your delivery address to make your next grocery order
              easier and faster.
            </p>
            <button
              onClick={openAddModal}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#116d22]"
            >
              <Plus size={17} />
              Add Your First Address
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-[2px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingId ? "Edit Address" : "Add New Address"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter your delivery details below.
                  </p>
                </div>

                <button
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Address Label
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Home", "Office", "Other"] as const).map(
                      (label) => {
                        const Icon =
                          label === "Home"
                            ? Home
                            : label === "Office"
                              ? BriefcaseBusiness
                              : MapPinned;

                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, label }))
                            }
                            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                              form.label === label
                                ? "border-[#16852B] bg-green-50 text-[#16852B]"
                                : "border-gray-200 text-gray-500 hover:border-green-200"
                            }`}
                          >
                            <Icon size={16} />
                            {label}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Enter full name"
                      required
                      maxLength={80}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="01XXXXXXXXX"
                      required
                      maxLength={20}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Street Address
                  </label>
                  <textarea
                    value={form.address}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    placeholder="House, road, street address"
                    rows={2}
                    required
                    maxLength={300}
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Area
                    </label>
                    <input
                      type="text"
                      value={form.area}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          area: e.target.value,
                        }))
                      }
                      placeholder="Area"
                      required
                      maxLength={80}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      City
                    </label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          city: e.target.value,
                        }))
                      }
                      placeholder="City"
                      required
                      maxLength={80}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        postalCode: e.target.value,
                      }))
                    }
                    placeholder="Postal code"
                    required
                    maxLength={15}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    disabled={submitting}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-[#16852B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#116d22] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting
                      ? "Saving..."
                      : editingId
                        ? "Update Address"
                        : "Save Address"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <Trash2 size={25} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-900">
                Delete Address?
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Are you sure you want to delete this address? This action
                cannot be undone.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  disabled={actionLoading === deleteId}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleDelete}
                  disabled={actionLoading === deleteId}
                  className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-60"
                >
                  {actionLoading === deleteId ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
