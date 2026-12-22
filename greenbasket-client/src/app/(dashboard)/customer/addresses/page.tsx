"use client";

import { useState, type FormEvent } from "react";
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

type Address = {
  id: number;
  label: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
};

const initialAddresses: Address[] = [
  {
    id: 1,
    label: "Home",
    name: "Customer Name",
    phone: "+880 1700-000000",
    address: "House 12, Road 05, Block B",
    area: "Nasirabad",
    city: "Chattogram",
    postalCode: "4000",
    isDefault: true,
  },
  {
    id: 2,
    label: "Office",
    name: "Customer Name",
    phone: "+880 1700-000000",
    address: "Building 08, Level 3, Agrabad Commercial Area",
    area: "Agrabad",
    city: "Chattogram",
    postalCode: "4100",
    isDefault: false,
  },
];

const emptyForm = {
  label: "Home",
  name: "",
  phone: "",
  address: "",
  area: "",
  city: "",
  postalCode: "",
};

export default function CustomerAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setIsModalOpen(true);
    setActiveMenu(null);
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
    setIsModalOpen(true);
    setActiveMenu(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (editingId !== null) {
      setAddresses((current) =>
        current.map((address) =>
          address.id === editingId ? { ...address, ...form } : address
        )
      );
    } else {
      const newAddress: Address = {
        ...form,
        id: Date.now(),
        isDefault: addresses.length === 0,
      };

      setAddresses((current) => [...current, newAddress]);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const setDefaultAddress = (id: number) => {
    setAddresses((current) =>
      current.map((address) => ({
        ...address,
        isDefault: address.id === id,
      }))
    );
    setActiveMenu(null);
  };

  const handleDelete = () => {
    if (deleteId === null) return;

    setAddresses((current) => {
      const updated = current.filter((address) => address.id !== deleteId);

      if (updated.length > 0 && !updated.some((item) => item.isDefault)) {
        updated[0].isDefault = true;
      }

      return updated;
    });

    setDeleteId(null);
    setActiveMenu(null);
  };

  const getAddressIcon = (label: string) => {
    if (label === "Office") return BriefcaseBusiness;
    if (label === "Other") return MapPinned;
    return Home;
  };

  return (
    <div className="space-y-7 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <Link href="/customer" className="transition hover:text-[#16852B]">
              Dashboard
            </Link>
            <span>/</span>
            <span className="font-medium text-[#16852B]">My Addresses</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            My Addresses
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your delivery addresses for a faster checkout.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#0F5F24]"
        >
          <Plus size={19} />
          Add New Address
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Saved Addresses</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">
                {addresses.length.toString().padStart(2, "0")}
              </h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
              <MapPin size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Default Address</p>
              <h3 className="mt-2 text-lg font-bold text-gray-900">
                {addresses.find((item) => item.isDefault)?.label ?? "Not Set"}
              </h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CheckCircle2 size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Available Locations</p>
              <h3 className="mt-2 text-lg font-bold text-gray-900">
                {new Set(addresses.map((item) => item.city)).size} Cities
              </h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
              <MapPinned size={21} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Your Saved Locations
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Choose a default location for your grocery deliveries.
          </p>
        </div>
        <span className="text-xs font-medium text-gray-400">
          {addresses.length} {addresses.length === 1 ? "Address" : "Addresses"}
        </span>
      </div>

      {addresses.length > 0 ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {addresses.map((address, index) => {
            const Icon = getAddressIcon(address.label);

            return (
              <motion.div
                key={address.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className={`relative rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6 ${
                  address.isDefault
                    ? "border-[#16852B]/40"
                    : "border-gray-100"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                        address.isDefault
                          ? "bg-green-50 text-[#16852B]"
                          : "bg-gray-50 text-gray-500"
                      }`}
                    >
                      <Icon size={22} />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-gray-900">
                          {address.label}
                        </h3>
                        {address.isDefault && (
                          <span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold text-[#16852B]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        Delivery Location
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <button
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === address.id ? null : address.id
                        )
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                      aria-label="Address options"
                    >
                      <MoreVertical size={20} />
                    </button>

                    <AnimatePresence>
                      {activeMenu === address.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -5 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="absolute right-0 top-11 z-20 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-xl"
                        >
                          <button
                            onClick={() => openEditModal(address)}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-green-50 hover:text-[#16852B]"
                          >
                            <Pencil size={16} />
                            Edit Address
                          </button>

                          {!address.isDefault && (
                            <button
                              onClick={() => setDefaultAddress(address.id)}
                              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-green-50 hover:text-[#16852B]"
                            >
                              <CheckCircle2 size={16} />
                              Set as Default
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setDeleteId(address.id);
                              setActiveMenu(null);
                            }}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                            Delete Address
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="my-5 border-t border-gray-100" />

                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-400">Receiver Name</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {address.name}
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin
                      size={16}
                      className="mt-0.5 shrink-0 text-[#16852B]"
                    />
                    <p className="text-sm leading-6 text-gray-600">
                      {address.address}, {address.area}, {address.city},{" "}
                      {address.postalCode}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Phone size={16} className="text-[#16852B]" />
                    <p className="text-sm text-gray-600">{address.phone}</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  {address.isDefault ? (
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#16852B]">
                      <CheckCircle2 size={15} />
                      Default delivery address
                    </span>
                  ) : (
                    <button
                      onClick={() => setDefaultAddress(address.id)}
                      className="text-xs font-semibold text-gray-500 transition hover:text-[#16852B]"
                    >
                      Set as default
                    </button>
                  )}

                  <button
                    onClick={() => openEditModal(address)}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-[#16852B] hover:text-[#16852B]"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-14 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-[#16852B]">
            <MapPin size={30} />
          </div>
          <h3 className="mt-5 text-lg font-bold text-gray-900">
            No Addresses Saved Yet
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Add your delivery address to make your next grocery checkout
            quicker and easier.
          </p>
          <button
            onClick={openAddModal}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0F5F24]"
          >
            <Plus size={18} />
            Add Your First Address
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-[#F0FDF4] to-[#DCFCE7] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#16852B] shadow-sm">
            <MapPinned size={21} />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">
              Delivery Made Easier
            </h3>
            <p className="mt-1 text-xs leading-5 text-gray-600">
              Keep your addresses updated for a smooth grocery delivery
              experience.
            </p>
          </div>
        </div>

        <Link
          href="/shop"
          className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#16852B] transition hover:gap-3"
        >
          Start Shopping
          <ArrowLeft size={16} className="rotate-180" />
        </Link>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              onClick={(event) => event.stopPropagation()}
              className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-gray-100 p-5 sm:p-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingId !== null ? "Edit Address" : "Add New Address"}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Enter your delivery details below.
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-red-50 hover:text-red-500"
                  aria-label="Close modal"
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Address Type
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: "Home", icon: Home },
                      { value: "Office", icon: BriefcaseBusiness },
                      { value: "Other", icon: MapPinned },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() =>
                            setForm((current) => ({
                              ...current,
                              label: item.value,
                            }))
                          }
                          className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-semibold transition ${
                            form.label === item.value
                              ? "border-[#16852B] bg-green-50 text-[#16852B]"
                              : "border-gray-200 text-gray-500 hover:border-green-200"
                          }`}
                        >
                          <Icon size={20} />
                          {item.value}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Receiver Name
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(event) =>
                        setForm({ ...form, name: event.target.value })
                      }
                      placeholder="Enter full name"
                      className="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Phone Number
                    </label>
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(event) =>
                        setForm({ ...form, phone: event.target.value })
                      }
                      placeholder="+880 1XXX-XXXXXX"
                      className="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Street Address
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.address}
                    onChange={(event) =>
                      setForm({ ...form, address: event.target.value })
                    }
                    placeholder="House, road, building, apartment..."
                    className="w-full resize-none rounded-xl border border-gray-200 p-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Area / Thana
                    </label>
                    <input
                      required
                      value={form.area}
                      onChange={(event) =>
                        setForm({ ...form, area: event.target.value })
                      }
                      placeholder="Enter area"
                      className="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      City
                    </label>
                    <input
                      required
                      value={form.city}
                      onChange={(event) =>
                        setForm({ ...form, city: event.target.value })
                      }
                      placeholder="Enter city"
                      className="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Postal Code
                  </label>
                  <input
                    required
                    value={form.postalCode}
                    onChange={(event) =>
                      setForm({ ...form, postalCode: event.target.value })
                    }
                    placeholder="Enter postal code"
                    className="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0F5F24]"
                  >
                    <Check size={17} />
                    {editingId !== null ? "Save Changes" : "Save Address"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteId !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setDeleteId(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <Trash2 size={25} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-gray-900">
                Delete Address?
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Are you sure you want to delete this saved delivery address?
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}