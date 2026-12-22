
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Package,
  Store,
  Tag,
  ImagePlus,
  Loader2,
  Save,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useSession } from "@/lib/auth-client";
import {
  categoryService,
  type Category,
} from "@/services/category.service";

interface ProductData {
  _id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string | { _id: string };
  storeId: string | { _id: string; name?: string };
  price: number;
  discount: number;
  images: string[];
  stock: number;
  unit: string;
  isAvailable: boolean;
  isFeatured: boolean;
}

interface StoreData {
  _id: string;
  name: string;
  isActive: boolean;
  managerId?: string | { _id: string } | null;
}

interface ProductForm {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  price: string;
  discount: string;
  stock: string;
  unit: string;
  images: string;
  isFeatured: boolean;
  isAvailable: boolean;
}

const generateSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const { data: session, isPending } = useSession();

  const [form, setForm] = useState<ProductForm>({
    name: "",
    slug: "",
    description: "",
    categoryId: "",
    price: "",
    discount: "0",
    stock: "",
    unit: "kg",
    images: "",
    isFeatured: false,
    isAvailable: true,
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [storeName, setStoreName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const userId = session?.user?.id;
  const userRole = session?.user?.role;

  const updateField = <K extends keyof ProductForm>(
    field: K,
    value: ProductForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const fetchProductData = useCallback(async () => {
    if (!userId || !productId) return;

    setLoading(true);

    try {
      const [productResponse, categoryResult, storeResponse] =
        await Promise.all([
          api.get(`/products/${productId}`),
          categoryService.getAllCategories(),
          api.get("/stores"),
        ]);

      const product: ProductData = productResponse.data.data;
      const stores: StoreData[] = storeResponse.data.data || [];

      const productStoreId =
        typeof product.storeId === "object"
          ? product.storeId._id
          : product.storeId;

      const managerStore = stores.find((store) => {
        const managerId =
          typeof store.managerId === "object" && store.managerId !== null
            ? store.managerId._id
            : store.managerId;

        return managerId === userId && store.isActive;
      });

      if (!managerStore || managerStore._id !== productStoreId) {
        toast.error("You cannot edit products from another store.");
        router.replace("/manager/products");
        return;
      }

      const categoryId =
        typeof product.categoryId === "object"
          ? product.categoryId._id
          : product.categoryId;

      setCategories(categoryResult);
      setStoreName(managerStore.name);

      setForm({
        name: product.name || "",
        slug: product.slug || "",
        description: product.description || "",
        categoryId,
        price: String(product.price ?? ""),
        discount: String(product.discount ?? 0),
        stock: String(product.stock ?? 0),
        unit: product.unit || "kg",
        images: (product.images || []).join("\n"),
        isFeatured: product.isFeatured ?? false,
        isAvailable: product.isAvailable ?? true,
      });
    } catch (error) {
      console.error("Failed to load product:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load product information.",
      );
      router.replace("/manager/products");
    } finally {
      setLoading(false);
    }
  }, [userId, productId, router]);

  useEffect(() => {
    if (isPending) return;

    if (!userId || userRole !== "manager") {
      setLoading(false);
      return;
    }

    fetchProductData();
  }, [isPending, userId, userRole, fetchProductData]);

  const handleNameChange = (value: string) => {
    setForm((previous) => ({
      ...previous,
      name: value,
      slug: slugManuallyEdited
        ? previous.slug
        : generateSlug(value),
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (userRole !== "manager") {
      toast.error("Only managers can update products.");
      return;
    }

    const price = Number(form.price);
    const discount = Number(form.discount);
    const stock = Number(form.stock);

    if (!form.name.trim() || !form.slug.trim() || !form.description.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!form.categoryId) {
      toast.error("Please select a category.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid price.");
      return;
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      toast.error("Discount must be between 0 and 100.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      toast.error("Please enter a valid stock quantity.");
      return;
    }

    const images = form.images
      .split("\n")
      .map((image) => image.trim())
      .filter(Boolean);

    if (images.some((image) => !/^https?:\/\/.+/i.test(image))) {
      toast.error("Please enter valid HTTP or HTTPS image URLs.");
      return;
    }

    setSubmitting(true);

    try {
      await api.patch(`/products/${productId}`, {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        categoryId: form.categoryId,
        price,
        discount,
        stock,
        unit: form.unit,
        images,
        isFeatured: form.isFeatured,
        isAvailable: form.isAvailable,
      });

      toast.success("Product updated successfully!");
      router.push("/manager/products");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update product.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-700" />
          <p className="text-sm text-gray-500">
            Loading product information...
          </p>
        </div>
      </div>
    );
  }

  if (!userId || userRole !== "manager") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-5">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h2 className="text-xl font-bold text-gray-900">
            Access Restricted
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Only store managers can edit products.
          </p>
          <Link
            href="/manager"
            className="mt-5 inline-flex rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/manager/products"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-700"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
              PRODUCT MANAGEMENT
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Edit Product
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Update your product information and inventory.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-green-100 bg-white p-3 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <Store size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-400">Assigned Store</p>
              <p className="text-sm font-bold text-gray-800">
                {storeName}
              </p>
            </div>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
                    <Package size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900">
                      Basic Information
                    </h2>
                    <p className="text-xs text-gray-500">
                      Edit product details.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Product Name *
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(event) =>
                        handleNameChange(event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Product Slug *
                    </label>
                    <input
                      required
                      value={form.slug}
                      onChange={(event) => {
                        setSlugManuallyEdited(true);
                        updateField(
                          "slug",
                          generateSlug(event.target.value),
                        );
                      }}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Description *
                    </label>
                    <textarea
                      required
                      rows={5}
                      maxLength={2000}
                      value={form.description}
                      onChange={(event) =>
                        updateField("description", event.target.value)
                      }
                      className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Tag size={16} className="text-green-700" />
                      Category *
                    </label>
                    <select
                      required
                      value={form.categoryId}
                      onChange={(event) =>
                        updateField("categoryId", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    >
                      <option value="">Select category</option>
                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Tag size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900">
                      Pricing & Inventory
                    </h2>
                    <p className="text-xs text-gray-500">
                      Update product pricing and stock.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Price (৳) *
                    </label>
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.price}
                      onChange={(event) =>
                        updateField("price", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={form.discount}
                      onChange={(event) =>
                        updateField("discount", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Stock *
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(event) =>
                        updateField("stock", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Unit *
                    </label>
                    <select
                      required
                      value={form.unit}
                      onChange={(event) =>
                        updateField("unit", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    >
                      <option value="kg">Kilogram (kg)</option>
                      <option value="g">Gram (g)</option>
                      <option value="liter">Liter</option>
                      <option value="ml">Milliliter (ml)</option>
                      <option value="piece">Piece</option>
                      <option value="pack">Pack</option>
                      <option value="dozen">Dozen</option>
                      <option value="box">Box</option>
                      <option value="bottle">Bottle</option>
                    </select>
                  </div>
                </div>

                {Number(form.price) > 0 && (
                  <div className="mt-5 rounded-xl bg-green-50 p-4">
                    <p className="text-xs font-medium text-green-800">
                      Customer Selling Price
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-green-800">
                      ৳
                      {(
                        Number(form.price) *
                        (1 - Math.min(100, Math.max(0, Number(form.discount) || 0)) / 100)
                      ).toFixed(2)}
                    </p>
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                    <ImagePlus size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900">
                      Product Images
                    </h2>
                    <p className="text-xs text-gray-500">
                      One image URL per line.
                    </p>
                  </div>
                </div>

                <textarea
                  rows={5}
                  value={form.images}
                  onChange={(event) =>
                    updateField("images", event.target.value)
                  }
                  placeholder="https://example.com/product.jpg"
                  className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <h2 className="mb-5 font-bold text-gray-900">
                  Product Visibility
                </h2>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 p-3 hover:border-green-200">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(event) =>
                      updateField("isAvailable", event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-green-700"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-gray-800">
                      Available for Sale
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      Allow customers to see this product.
                    </span>
                  </span>
                </label>

                <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 p-3 hover:border-green-200">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(event) =>
                      updateField("isFeatured", event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-green-700"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-gray-800">
                      Featured Product
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      Mark this product as featured.
                    </span>
                  </span>
                </label>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <h2 className="mb-4 font-bold text-gray-900">
                  Assigned Store
                </h2>
                <div className="flex items-center gap-3 rounded-xl bg-green-50 p-4">
                  <Store size={22} className="shrink-0 text-green-700" />
                  <div>
                    <p className="text-sm font-bold text-green-900">
                      {storeName}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-green-700">
                      <CheckCircle2 size={13} />
                      Verified assignment
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <button
                  type="submit"
                  disabled={submitting || categories.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#0F5F24] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Save Changes
                    </>
                  )}
                </button>

                <Link
                  href="/manager/products"
                  className="block w-full rounded-xl border border-gray-200 px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </Link>
              </section>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
