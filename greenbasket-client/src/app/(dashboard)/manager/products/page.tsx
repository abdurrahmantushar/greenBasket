
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  Eye,
  Filter,
  RefreshCw,
  Store,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useSession } from "@/lib/auth-client";
import {
  categoryService,
  type Category,
} from "@/services/category.service";

interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: {
    _id: string;
    name: string;
  } | string;
  storeId: {
    _id: string;
    name: string;
  } | string;
  price: number;
  discount: number;
  images: string[];
  stock: number;
  unit: string;
  isAvailable: boolean;
  isFeatured: boolean;
  createdAt?: string;
}

interface StoreData {
  _id: string;
  name: string;
  isActive: boolean;
  approvalStatus: "pending" | "approved" | "rejected" | "suspended";
  managerId?: {
    _id: string;
  } | string | null;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

type StatusFilter = "all" | "available" | "outOfStock" | "unavailable";

const PAGE_SIZE = 9;

const getCategoryName = (product: Product) =>
  typeof product.categoryId === "object"
    ? product.categoryId.name
    : "Uncategorized";

const getProductImage = (product: Product) =>
  product.images?.[0] || "/images/products/product-placeholder.png";

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

export default function ManagerProductsPage() {
  const { data: session, isPending } = useSession();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [store, setStore] = useState<StoreData | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 0,
  });

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const userId = session?.user?.id;
  const userRole = session?.user?.role;

  const fetchProducts = useCallback(
    async (showRefresh = false) => {
      if (!userId) return;

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const [categoryResult, storeResponse] = await Promise.all([
          categoryService.getAllCategories(),
          api.get("/stores/my-store").catch((error) => {
            if (error.response?.status === 404) {
              return null;
            }

            throw error;
          }),
        ]);

        setCategories(categoryResult);

        const assignedStore: StoreData | null =
          storeResponse?.data?.data || null;

        if (!assignedStore) {
          setStore(null);
          setProducts([]);
          setPagination({
            total: 0,
            page: 1,
            limit: PAGE_SIZE,
            totalPages: 0,
          });
          return;
        }

        if (
          assignedStore.approvalStatus !== "approved" ||
          !assignedStore.isActive
        ) {
          setStore(null);
          setProducts([]);
          setPagination({
            total: 0,
            page: 1,
            limit: PAGE_SIZE,
            totalPages: 0,
          });
          return;
        }

        setStore(assignedStore);

        const productResponse = await api.get("/products", {
          params: {
            storeId: assignedStore._id,
            page,
            limit: PAGE_SIZE,
            sort,
          },
        });

        const result = productResponse.data.data;

        setProducts(result.products || []);
        setPagination(
          result.pagination || {
            total: 0,
            page: 1,
            limit: PAGE_SIZE,
            totalPages: 0,
          },
        );
      } catch (error) {
        console.error("Failed to load manager products:", error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load products.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [userId, page, sort],
  );

  useEffect(() => {
    if (isPending) return;

    if (!userId || userRole !== "manager") {
      setLoading(false);
      return;
    }

    fetchProducts();
  }, [isPending, userId, userRole, fetchProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        !search.trim() ||
        product.name.toLowerCase().includes(search.toLowerCase().trim());

      const matchesCategory =
        categoryFilter === "all" ||
        (typeof product.categoryId === "object"
          ? product.categoryId._id
          : product.categoryId) === categoryFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "available" &&
          product.isAvailable &&
          product.stock > 0) ||
        (statusFilter === "outOfStock" && product.stock <= 0) ||
        (statusFilter === "unavailable" && !product.isAvailable);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const statistics = useMemo(() => {
    const available = products.filter(
      (product) => product.isAvailable && product.stock > 0,
    ).length;

    const outOfStock = products.filter(
      (product) => product.stock <= 0,
    ).length;

    const unavailable = products.filter(
      (product) => !product.isAvailable,
    ).length;

    return {
      total: pagination.total,
      available,
      outOfStock,
      unavailable,
    };
  }, [products, pagination.total]);

  const handleDeactivate = async () => {
    if (!deleteTarget) return;

    setDeactivating(true);

    try {
      await api.patch(`/products/${deleteTarget._id}/deactivate`);

      toast.success("Product deactivated successfully.");
      setDeleteTarget(null);

      if (products.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchProducts(true);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to deactivate product.",
      );
    } finally {
      setDeactivating(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setSort("newest");
    setPage(1);
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-700" />
          <p className="text-sm font-medium text-gray-500">
            Loading your products...
          </p>
        </div>
      </div>
    );
  }

  if (!userId || userRole !== "manager") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-5">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <XCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h2 className="text-xl font-bold text-gray-900">
            Access Restricted
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Only store managers can access product management.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-5">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <Store className="mx-auto mb-4 h-12 w-12 text-amber-500" />
          <h2 className="text-xl font-bold text-gray-900">
            No Active Store
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            Your store must be approved and active before you can manage
            products. Please check your store request status or contact
            the administrator.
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
      <div className="mx-auto max-w-[1500px]">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-center"
        >
          <div>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
              MANAGER PANEL
            </span>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Manage Products
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your store products, inventory and availability.
            </p>

            <div className="mt-3 flex items-center gap-2 text-sm font-medium text-green-700">
              <Store size={16} />
              {store.name}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fetchProducts(true)}
              disabled={refreshing}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-green-300 hover:text-green-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/manager/products/add"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F5F24]"
            >
              <Plus size={19} />
              Add New Product
            </Link>
          </div>
        </motion.div>

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Products",
              value: statistics.total,
              icon: Package,
              color: "bg-blue-50 text-blue-700",
              description: "All store products",
            },
            {
              label: "Available",
              value: statistics.available,
              icon: CheckCircle2,
              color: "bg-green-50 text-green-700",
              description: "Ready for customers",
            },
            {
              label: "Out of Stock",
              value: statistics.outOfStock,
              icon: AlertTriangle,
              color: "bg-amber-50 text-amber-700",
              description: "Need restocking",
            },
            {
              label: "Unavailable",
              value: statistics.unavailable,
              icon: XCircle,
              color: "bg-red-50 text-red-700",
              description: "Deactivated products",
            },
          ].map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900">
                      {stat.value}
                    </p>
                  </div>

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                  >
                    <Icon size={23} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-400">
                  {stat.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-green-700" />
            <h2 className="text-sm font-bold text-gray-800">
              Search & Filters
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search products..."
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
              />
            </div>

            <div className="relative">
              <Filter
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={categoryFilter}
                onChange={(event) => {
                  setCategoryFilter(event.target.value);
                  setPage(1);
                }}
                className="h-12 w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:bg-white"
              >
                <option value="all">All Categories</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as StatusFilter);
                setPage(1);
              }}
              className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="outOfStock">Out of Stock</option>
              <option value="unavailable">Unavailable</option>
            </select>

            <div className="flex gap-2">
              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
                className="h-12 min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-green-600 focus:bg-white"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priceLow">Price: Low to High</option>
                <option value="priceHigh">Price: High to Low</option>
                <option value="name">Name: A-Z</option>
              </select>

              <button
                type="button"
                onClick={resetFilters}
                title="Reset filters"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <RefreshCw size={17} />
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-500">
              Showing{" "}
              <span className="font-bold text-gray-800">
                {filteredProducts.length}
              </span>{" "}
              products on this page
            </p>

            <p className="text-xs font-medium text-gray-500">
              Total: {pagination.total} products
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Your Products
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Products belonging to {store.name}
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
              <ShoppingBag size={14} />
              {pagination.total} Products
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                <Package size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-gray-900">
                {products.length === 0
                  ? "No Products Yet"
                  : "No Matching Products"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                {products.length === 0
                  ? "Your store does not have any products yet. Add your first product to get started."
                  : "Try changing your search or filters to find products."}
              </p>

              {products.length === 0 ? (
                <Link
                  href="/manager/products/add"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800"
                >
                  <Plus size={18} />
                  Add Your First Product
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[850px]">
                  <thead>
                    <tr className="bg-gray-50 text-left text-xs font-bold uppercase tracking-wide text-gray-500">
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Stock</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredProducts.map((product) => (
                      <tr
                        key={product._id}
                        className="transition hover:bg-green-50/40"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                              <img
                                src={getProductImage(product)}
                                alt={product.name}
                                className="h-full w-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[220px] truncate text-sm font-bold text-gray-900">
                                {product.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                {product.slug}
                              </p>
                              {product.isFeatured && (
                                <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                  Featured
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-sm text-gray-600">
                            {getCategoryName(product)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="text-sm font-bold text-gray-900">
                            {formatPrice(
                              product.price * (1 - product.discount / 100),
                            )}
                          </div>

                          {product.discount > 0 && (
                            <p className="mt-1 text-xs text-gray-400 line-through">
                              {formatPrice(product.price)}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div
                            className={`text-sm font-bold ${
                              product.stock <= 0
                                ? "text-red-600"
                                : product.stock <= 5
                                  ? "text-amber-600"
                                  : "text-gray-800"
                            }`}
                          >
                            {product.stock} {product.unit}
                          </div>
                          <p className="mt-1 text-xs text-gray-400">
                            {product.stock <= 0
                              ? "Out of stock"
                              : product.stock <= 5
                                ? "Low stock"
                                : "In stock"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          {product.isAvailable ? (
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                                product.stock > 0
                                  ? "bg-green-50 text-green-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {product.stock > 0 ? (
                                <CheckCircle2 size={13} />
                              ) : (
                                <AlertTriangle size={13} />
                              )}
                              {product.stock > 0 ? "Available" : "Out of Stock"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700">
                              <XCircle size={13} />
                              Unavailable
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/shop/${product.slug}`}
                              title="View product"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Eye size={16} />
                            </Link>

                            <Link
                              href={`/manager/products/edit/${product._id}`}
                              title="Edit product"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                            >
                              <Edit3 size={16} />
                            </Link>

                            {product.isAvailable && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(product)}
                                title="Deactivate product"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
                {filteredProducts.map((product) => (
                  <div
                    key={product._id}
                    className="rounded-2xl border border-gray-100 p-4"
                  >
                    <div className="flex gap-3">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                        <img
                          src={getProductImage(product)}
                          alt={product.name}
                          className="h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-gray-900">
                          {product.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {getCategoryName(product)}
                        </p>

                        <p className="mt-2 font-bold text-green-700">
                          {formatPrice(
                            product.price * (1 - product.discount / 100),
                          )}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Stock: {product.stock} {product.unit}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                      {product.isAvailable ? (
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                          {product.stock > 0 ? "Available" : "Out of Stock"}
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                          Unavailable
                        </span>
                      )}

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/manager/products/edit/${product._id}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700"
                        >
                          <Edit3 size={16} />
                        </Link>

                        {product.isAvailable && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="min-w-24 text-center text-sm font-semibold text-gray-700">
                  {page} / {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Trash2 size={23} />
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deactivating}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  <X size={19} />
                </button>
              </div>

              <h2 className="mt-5 text-xl font-bold text-gray-900">
                Deactivate Product?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Are you sure you want to deactivate{" "}
                <span className="font-bold text-gray-800">
                  {deleteTarget.name}
                </span>
                ? It will no longer appear in the active product listing.
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={deactivating}
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={deactivating}
                  onClick={handleDeactivate}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  {deactivating ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Deactivating...
                    </>
                  ) : (
                    <>
                      <Trash2 size={17} />
                      Yes, Deactivate
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
