"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ImagePlus,
  Package,
  Store,
  Tag,
  DollarSign,
  Boxes,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Upload,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/axios";
import {
  categoryService,
  type Category,
} from "@/services/category.service";

interface StoreData {
  _id: string;
  name: string;
  slug: string;
  address?: string;
  isActive: boolean;
  approvalStatus: "pending" | "approved" | "rejected" | "suspended";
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
  isFeatured: boolean;
  isAvailable: boolean;
}

const initialForm: ProductForm = {
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  price: "",
  discount: "0",
  stock: "",
  unit: "kg",
  isFeatured: false,
  isAvailable: true,
};

const MAX_IMAGES = 8;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const generateSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function AddProductPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [assignedStore, setAssignedStore] = useState<StoreData | null>(null);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const userId = session?.user?.id;
  const userRole = session?.user?.role;

  const imagePreviews = useMemo(
    () => selectedImages.map((file) => URL.createObjectURL(file)),
    [selectedImages],
  );

  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagePreviews]);

  const updateField = <K extends keyof ProductForm>(
    field: K,
    value: ProductForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const fetchInitialData = useCallback(async () => {
    if (!userId) return;

    setLoading(true);

    try {
      const [categoryResult, storeResponse] = await Promise.all([
        categoryService.getAllCategories(),
        api.get("/stores/my-store"),
      ]);

      const store: StoreData | null = storeResponse.data.data || null;

      setCategories(categoryResult);
      setAssignedStore(
        store?.approvalStatus === "approved" && store.isActive
          ? store
          : null,
      );
    } catch (error) {
      console.error("Failed to load product form data:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load categories or store information.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isPending) return;

    if (!userId || userRole !== "manager") {
      setLoading(false);
      return;
    }

    fetchInitialData();
  }, [isPending, userId, userRole, fetchInitialData]);

  const handleNameChange = (value: string) => {
    setForm((previous) => ({
      ...previous,
      name: value,
      slug: slugManuallyEdited
        ? previous.slug
        : generateSlug(value),
    }));
  };

  const handleSlugChange = (value: string) => {
    setSlugManuallyEdited(true);
    updateField("slug", generateSlug(value));
  };

  const handleImageSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const remainingSlots = MAX_IMAGES - selectedImages.length;

    if (remainingSlots <= 0) {
      toast.error(`You can upload maximum ${MAX_IMAGES} images.`);
      event.target.value = "";
      return;
    }

    const validFiles: File[] = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image.`);
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`${file.name} exceeds the 5 MB limit.`);
        continue;
      }

      validFiles.push(file);
    }

    const availableFiles = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      toast.error(`Only ${remainingSlots} more image(s) can be added.`);
    }

    setSelectedImages((previous) => [
      ...previous,
      ...availableFiles,
    ]);

    event.target.value = "";
  };

  const removeImage = (index: number) => {
    setSelectedImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (userRole !== "manager") {
      toast.error("Only managers can create products.");
      return;
    }

    if (!assignedStore) {
      toast.error("You don't have an approved active store.");
      return;
    }

    if (!form.categoryId) {
      toast.error("Please select a category.");
      return;
    }

    const price = Number(form.price);
    const discount = Number(form.discount);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid product price.");
      return;
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      toast.error("Discount must be between 0 and 100.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      toast.error("Stock must be a valid non-negative whole number.");
      return;
    }

    if (!form.name.trim() || !form.slug.trim() || !form.description.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (form.name.trim().length < 2) {
      toast.error("Product name must contain at least 2 characters.");
      return;
    }

    if (form.description.trim().length < 10) {
      toast.error("Description must contain at least 10 characters.");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
      toast.error("Please enter a valid product slug.");
      return;
    }

    if (!form.unit.trim()) {
      toast.error("Please select a product unit.");
      return;
    }

    if (selectedImages.length > MAX_IMAGES) {
      toast.error(`You can upload maximum ${MAX_IMAGES} images.`);
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("slug", form.slug.trim());
      formData.append("description", form.description.trim());
      formData.append("categoryId", form.categoryId);
      formData.append("price", String(price));
      formData.append("discount", String(discount));
      formData.append("stock", String(stock));
      formData.append("unit", form.unit);
      formData.append("isFeatured", String(form.isFeatured));
      formData.append("isAvailable", String(form.isAvailable));

      selectedImages.forEach((image) => {
        formData.append("images", image);
      });

      await api.post("/products", formData);

      toast.success("Product created successfully!");

      router.push("/manager/products");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to create product.";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-700" />
          <p className="text-sm font-medium text-gray-500">
            Preparing product form...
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
            Only authenticated store managers can create products.
          </p>

          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!assignedStore) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-5">
        <div className="max-w-lg rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <Store className="mx-auto mb-4 h-12 w-12 text-amber-500" />

          <h2 className="text-xl font-bold text-gray-900">
            No Active Store Assigned
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            You need an approved and active assigned store before creating
            products. Please contact the administrator.
          </p>

          <Link
            href="/manager"
            className="mt-5 inline-flex rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-7"
        >
          <Link
            href="/manager/products"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-700"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                  PRODUCT MANAGEMENT
                </span>

                <Sparkles size={16} className="text-green-600" />
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                Add New Product
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Add a grocery product to your assigned store inventory.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-green-100 bg-white p-3 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <Store size={22} />
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400">
                  Assigned Store
                </p>

                <p className="max-w-[190px] truncate text-sm font-bold text-gray-800">
                  {assignedStore.name}
                </p>
              </div>

              <CheckCircle2 size={18} className="text-green-600" />
            </div>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <motion.section
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
                    <Package size={21} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Basic Information
                    </h2>

                    <p className="text-xs text-gray-500">
                      Enter the product details.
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
                      placeholder="e.g. Fresh Red Apples"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Product Slug *
                    </label>

                    <input
                      required
                      value={form.slug}
                      onChange={(event) =>
                        handleSlugChange(event.target.value)
                      }
                      placeholder="fresh-red-apples"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />

                    <p className="mt-1.5 text-xs text-gray-400">
                      Automatically generated from product name. You can edit
                      it.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Product Description *
                    </label>

                    <textarea
                      required
                      rows={5}
                      maxLength={2000}
                      value={form.description}
                      onChange={(event) =>
                        updateField("description", event.target.value)
                      }
                      placeholder="Describe the product, quality, freshness and other details..."
                      className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {form.description.length}/2000
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Tag size={16} className="text-green-700" />
                      Product Category *
                    </label>

                    <select
                      required
                      value={form.categoryId}
                      onChange={(event) =>
                        updateField("categoryId", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    >
                      <option value="">Select a category</option>

                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>

                    {categories.length === 0 && (
                      <p className="mt-2 text-xs text-red-500">
                        No active categories found. Please contact the admin.
                      </p>
                    )}
                  </div>
                </div>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <DollarSign size={21} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Pricing & Inventory
                    </h2>

                    <p className="text-xs text-gray-500">
                      Set product price, discount and available stock.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Regular Price (৳) *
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
                      placeholder="120"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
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
                      step="1"
                      value={form.discount}
                      onChange={(event) =>
                        updateField("discount", event.target.value)
                      }
                      placeholder="0"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Available Stock *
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
                      placeholder="50"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Product Unit *
                    </label>

                    <select
                      required
                      value={form.unit}
                      onChange={(event) =>
                        updateField("unit", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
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

                    <div className="mt-1 flex items-center gap-3">
                      <span className="text-2xl font-extrabold text-green-800">
                        ৳
                        {(
                          Number(form.price) *
                          (1 -
                            Math.min(
                              100,
                              Math.max(0, Number(form.discount) || 0),
                            ) /
                              100)
                        ).toFixed(2)}
                      </span>

                      {Number(form.discount) > 0 &&
                        Number(form.discount) <= 100 && (
                          <span className="rounded-full bg-green-200 px-2.5 py-1 text-xs font-bold text-green-800">
                            {form.discount}% OFF
                          </span>
                        )}
                    </div>
                  </div>
                )}
              </motion.section>

              <motion.section
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                    <ImagePlus size={21} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Product Images
                    </h2>

                    <p className="text-xs text-gray-500">
                      Upload product images directly.
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="product-images"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-200 bg-green-50/50 px-5 py-9 text-center transition hover:border-green-500 hover:bg-green-50"
                >
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                    <Upload size={26} />
                  </div>

                  <p className="text-sm font-bold text-gray-800">
                    Click to upload product images
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    PNG, JPG, JPEG, WEBP
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Maximum 8 images · 5 MB per image
                  </p>

                  <input
                    id="product-images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageSelect}
                    disabled={selectedImages.length >= MAX_IMAGES}
                    className="hidden"
                  />
                </label>

                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-700">
                    Selected Images
                  </p>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                    {selectedImages.length}/{MAX_IMAGES}
                  </span>
                </div>

                {selectedImages.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {selectedImages.map((image, index) => (
                      <div
                        key={`${image.name}-${image.lastModified}-${index}`}
                        className="group relative"
                      >
                        <div className="relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                          <img
                            src={imagePreviews[index]}
                            alt={image.name}
                            className="h-full w-full object-cover"
                          />

                          {index === 0 && (
                            <span className="absolute bottom-2 left-2 rounded-full bg-green-700 px-2.5 py-1 text-[10px] font-bold text-white">
                              Main Image
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow-md transition hover:bg-red-600"
                          aria-label={`Remove ${image.name}`}
                        >
                          <Trash2 size={15} />
                        </button>

                        <p className="mt-2 truncate text-xs text-gray-500">
                          {image.name}
                        </p>

                        <p className="text-[10px] text-gray-400">
                          {(image.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl bg-gray-50 px-4 py-5 text-center text-xs text-gray-400">
                    No images selected yet.
                  </p>
                )}
              </motion.section>
            </div>

            <div className="space-y-6">
              <motion.section
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
                    <Boxes size={21} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Store Information
                    </h2>

                    <p className="text-xs text-gray-500">
                      Your assigned store
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-green-100 bg-green-50/70 p-4">
                  <div className="flex items-center gap-2">
                    <Store size={18} className="text-green-700" />

                    <span className="text-sm font-bold text-green-900">
                      {assignedStore.name}
                    </span>
                  </div>

                  {assignedStore.address && (
                    <p className="mt-2 text-xs leading-5 text-gray-500">
                      {assignedStore.address}
                    </p>
                  )}

                  <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-green-700">
                    <CheckCircle2 size={14} />
                    Approved and active store
                  </div>
                </div>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <h2 className="mb-5 font-bold text-gray-900">
                  Product Visibility
                </h2>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-green-200">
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

                    <span className="mt-1 block text-xs leading-5 text-gray-500">
                      Customers can see and purchase this product.
                    </span>
                  </span>
                </label>

                <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-green-200">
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

                    <span className="mt-1 block text-xs leading-5 text-gray-500">
                      Mark this product as featured.
                    </span>
                  </span>
                </label>
              </motion.section>

              <motion.section
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <h2 className="mb-3 font-bold text-gray-900">
                  Product Checklist
                </h2>

                <div className="space-y-3 text-sm">
                  {[
                    { label: "Product name", done: !!form.name.trim() },
                    { label: "Product slug", done: !!form.slug.trim() },
                    {
                      label: "Description",
                      done: form.description.trim().length >= 10,
                    },
                    { label: "Category", done: !!form.categoryId },
                    { label: "Price", done: Number(form.price) > 0 },
                    {
                      label: "Stock",
                      done:
                        form.stock !== "" &&
                        Number.isInteger(Number(form.stock)) &&
                        Number(form.stock) >= 0,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="text-gray-600">{item.label}</span>

                      {item.done ? (
                        <CheckCircle2
                          size={17}
                          className="text-green-600"
                        />
                      ) : (
                        <X size={17} className="text-gray-300" />
                      )}
                    </div>
                  ))}
                </div>
              </motion.section>

              <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <button
                  type="submit"
                  disabled={submitting || categories.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F5F24] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Creating Product...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} />
                      Create Product
                    </>
                  )}
                </button>

                <Link
                  href="/manager/products"
                  className="block w-full rounded-xl border border-gray-200 px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}