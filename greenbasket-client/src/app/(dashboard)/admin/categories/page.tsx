"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Layers,
  ImagePlus,
  Loader2,
  RefreshCw,
  AlertCircle,
  Package,
} from "lucide-react";
import {
  categoryService,
  type Category,
  type CategoryPayload,
} from "@/services/category.service";
import { toast } from "sonner";

const initialForm: CategoryPayload = {
  name: "",
  slug: "",
  description: "",
  image: "",
};

import { useSession } from "@/lib/auth-client";

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isAdmin = session?.user?.role === "admin";

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryPayload>(initialForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    if (isPending || !isAdmin) return;

    try {
      setLoading(true);
      const result = await categoryService.getAllCategories();
      setCategories(result);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load categories",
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

    void fetchCategories();
  }, [session, isPending, isAdmin, router, fetchCategories]);

  const filteredCategories = categories.filter((category) =>
    `${category.name} ${category.slug}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      image: category.image || "",
    });
    setModalOpen(true);
  };

  const handleNameChange = (name: string) => {
    setForm((previous) => ({
      ...previous,
      name,
      slug: editingCategory
        ? previous.slug
        : name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isAdmin) return;

    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Category name and slug are required");
      return;
    }

    try {
      setSaving(true);

      const payload: CategoryPayload = {
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase(),
        description: form.description?.trim(),
        image: form.image?.trim(),
      };

      if (editingCategory) {
        await categoryService.updateCategory(editingCategory._id, payload);
        toast.success("Category updated successfully");
      } else {
        await categoryService.createCategory(payload);
        toast.success("Category created successfully");
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingCategory(null);
      await fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deletingCategory || !isAdmin) return;

    try {
      setDeleting(true);
      await categoryService.deactivateCategory(deletingCategory._id);
      toast.success("Category deactivated successfully");
      setDeletingCategory(null);
      await fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to deactivate category",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (isPending || !session || !isAdmin) {
    return null;
  }
  return (
    <div className="min-h-screen bg-[#F6FAF6] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#16852B]">
              <Layers size={17} />
              ADMIN MANAGEMENT
            </div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Categories
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage your grocery marketplace categories.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#0F5F24]"
          >
            <Plus size={19} />
            Add Category
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Categories"
            value={categories.length}
            icon={<Layers size={21} />}
          />
          <StatCard
            title="Active Categories"
            value={categories.filter((item) => item.isActive).length}
            icon={<Package size={21} />}
          />
          <StatCard
            title="Inactive Categories"
            value={categories.filter((item) => !item.isActive).length}
            icon={<AlertCircle size={21} />}
          />
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-gray-900">All Categories</h2>
              <p className="mt-1 text-xs text-gray-500">
                {filteredCategories.length} categories found
              </p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1 sm:w-72">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search categories..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#16852B] focus:bg-white"
                />
              </div>

              <button
                onClick={fetchCategories}
                disabled={loading}
                className="rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                aria-label="Refresh categories"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-36 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 rounded-2xl bg-green-50 p-5 text-[#16852B]">
                <Layers size={35} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                {search ? "No categories found" : "No categories yet"}
              </h3>
              <p className="mt-2 max-w-sm text-sm text-gray-500">
                {search
                  ? "Try another search keyword."
                  : "Create your first category to organize your grocery products."}
              </p>
              {!search && (
                <button
                  onClick={openCreateModal}
                  className="mt-5 flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0F5F24]"
                >
                  <Plus size={18} />
                  Create First Category
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCategories.map((category, index) => (
                <motion.div
                  key={category._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="group overflow-hidden rounded-xl border border-gray-100 transition hover:border-green-200 hover:shadow-md"
                >
                  <div className="flex gap-4 p-4">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-green-50">
                      {category.image ? (
                        <Image
                          src={category.image}
                          alt={category.name}
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="80px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#16852B]">
                          <ImagePlus size={27} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate font-bold text-gray-900">
                          {category.name}
                        </h3>
                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${category.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-500"
                            }`}
                        >
                          {category.isActive ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </div>

                      <p className="mt-1 truncate text-xs text-gray-400">
                        /{category.slug}
                      </p>

                      <p className="mt-2 line-clamp-2 text-xs text-gray-500">
                        {category.description || "No description provided."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-gray-100 bg-gray-50/70 px-4 py-3">
                    <button
                      onClick={() => openEditModal(category)}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-green-300 hover:text-[#16852B]"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    {category.isActive && (
                      <button
                        onClick={() => setDeletingCategory(category)}
                        className="flex items-center gap-1.5 rounded-lg border border-red-100 bg-white px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        Deactivate
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingCategory ? "Edit Category" : "Create Category"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter your category information below.
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Category Name" required>
                  <input
                    value={form.name}
                    onChange={(event) => handleNameChange(event.target.value)}
                    placeholder="e.g. Fruits & Vegetables"
                    required
                    className="form-input"
                  />
                </FormField>

                <FormField label="Slug" required>
                  <input
                    value={form.slug}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        slug: event.target.value
                          .toLowerCase()
                          .trim()
                          .replace(/[^a-z0-9-]+/g, "-"),
                      }))
                    }
                    placeholder="fruits-vegetables"
                    required
                    className="form-input"
                  />
                </FormField>

                <FormField label="Description">
                  <textarea
                    value={form.description || ""}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Write a short category description..."
                    rows={3}
                    className="form-input resize-none"
                  />
                </FormField>

                <FormField label="Image URL">
                  <input
                    type="url"
                    value={form.image || ""}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        image: event.target.value,
                      }))
                    }
                    placeholder="https://example.com/category.jpg"
                    className="form-input"
                  />
                </FormField>

                {form.image && (
                  <div className="relative h-32 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                    <Image
                      src={form.image}
                      alt="Category preview"
                      fill
                      unoptimized
                      className="object-contain"
                      sizes="100vw"
                    />
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    disabled={saving}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0F5F24] disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Plus size={17} />
                    )}
                    {editingCategory ? "Save Changes" : "Create Category"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletingCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500">
                <Trash2 size={23} />
              </div>
              <h2 className="text-lg font-bold text-gray-900">
                Deactivate Category?
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Are you sure you want to deactivate{" "}
                <span className="font-semibold text-gray-800">
                  {deletingCategory.name}
                </span>
                ? This category will no longer appear as an active category.
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setDeletingCategory(null)}
                  disabled={deleting}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeactivate}
                  disabled={deleting}
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-60"
                >
                  {deleting && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  Deactivate
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .form-input {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          background: #f9fafb;
          padding: 0.75rem 1rem;
          font-size: 0.875rem;
          outline: none;
          transition: 0.2s;
        }

        .form-input:focus {
          border-color: #16852b;
          background: white;
          box-shadow: 0 0 0 3px rgb(22 133 43 / 8%);
        }
      `}</style>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="rounded-xl bg-green-50 p-3 text-[#16852B]">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}
