
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Heart,
  ShoppingCart,
  ChevronDown,
  Grid2X2,
  List,
  ArrowRight,
  Leaf,
} from "lucide-react";
import { toast } from "sonner";

import {
  productService,
  type Product,
  type ProductPagination,
} from "@/services/product.service";
import {
  categoryService,
  type Category,
} from "@/services/category.service";
import { wishlistService } from "@/services/wishlist.service";
import { useCart } from "@/components/cart/cart-context";

const fallbackImage = "/images/products/product-placeholder.png";

function ShopContent() {
  const searchParams = useSearchParams();
  const { addItem } = useCart();

  const categoryParam = searchParams.get("category");
  const searchParam = searchParams.get("search") ?? "";

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<ProductPagination>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  });

  const [activeCategory, setActiveCategory] = useState("All Products");
  const [search, setSearch] = useState(searchParam);
  const [sortBy, setSortBy] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(500);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState<string | null>(null);
  const [mobileFilter, setMobileFilter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [addingProduct, setAddingProduct] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const result = await categoryService.getAllCategories();
        setCategories(result.filter((category) => category.isActive));
      } catch {
        toast.error("Failed to load categories");
      }
    };

    loadCategories();
  }, []);

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const result = await wishlistService.getWishlist();
        setWishlist(result.products.map((product) => product._id));
      } catch {
        setWishlist([]);
      }
    };

    loadWishlist();
  }, []);

  useEffect(() => {
    if (!categoryParam) {
      setActiveCategory("All Products");
      return;
    }

    const matchingCategory = categories.find(
      (category) =>
        category.name === categoryParam ||
        category.slug === categoryParam,
    );

    if (matchingCategory) {
      setActiveCategory(matchingCategory._id);
    }
  }, [categoryParam, categories]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await productService.getAllProducts({
        search: search.trim() || undefined,
        categoryId:
          activeCategory !== "All Products"
            ? activeCategory
            : undefined,
        maxPrice,
        page,
        limit: 12,
        sort:
          sortBy === "low"
            ? "priceLow"
            : sortBy === "high"
              ? "priceHigh"
              : "newest",
      });

      setProducts(result.products);
      setPagination(result.pagination);
    } catch (err) {
      setProducts([]);
      setPagination({
        total: 0,
        page: 1,
        limit: 12,
        totalPages: 0,
      });

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load products",
      );
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search, maxPrice, page, sortBy]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchProducts();
    }, 300);

    return () => clearTimeout(timeout);
  }, [fetchProducts]);

  const selectCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    setPage(1);
  };

  const toggleWishlist = async (productId: string) => {
    if (wishlistLoading) return;

    setWishlistLoading(productId);

    try {
      const alreadyInWishlist = wishlist.includes(productId);

      const result = alreadyInWishlist
        ? await wishlistService.removeFromWishlist(productId)
        : await wishlistService.addToWishlist(productId);

      setWishlist(result.products.map((product) => product._id));

      toast.success(
        alreadyInWishlist
          ? "Removed from wishlist"
          : "Added to wishlist",
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to update wishlist",
      );
    } finally {
      setWishlistLoading(null);
    }
  };

  const handleAddToCart = async (product: Product) => {
    if (product.stock <= 0 || !product.isAvailable) {
      toast.error("This product is currently unavailable");
      return;
    }

    setAddingProduct(product._id);

    try {
      const discount = product.discount || 0;
      const finalPrice = product.price * (1 - discount / 100);

      await addItem(
        {
          id: product._id,
          name: product.name,
          category: product.categoryId?.name || "Grocery",
          image: product.images?.[0] || fallbackImage,
          price: finalPrice,
          oldPrice: product.price,
          unit: product.unit,
          stock: product.stock,
        },
        1,
      );

      toast.success("Product added to cart");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to add product to cart",
      );
    } finally {
      setAddingProduct(null);
    }
  };

  const clearFilters = () => {
    setActiveCategory("All Products");
    setMaxPrice(500);
    setSearch("");
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[#F7FAF5]">
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0D6428] via-[#16852B] to-[#2E9C42]">
        <div className="absolute -right-20 -top-28 size-80 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 left-1/3 size-96 rounded-full border border-white/10" />

        <div className="relative mx-auto flex max-w-[1650px] flex-col justify-between gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8 lg:py-20">
          <div className="max-w-2xl text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider">
              <Leaf size={15} />
              Freshness Delivered Daily
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Explore Our
              <br />
              Fresh Collection
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-green-50/90 sm:text-base">
              Discover fresh groceries, everyday essentials, and amazing
              deals all in one place. Quality products delivered to
              your doorstep.
            </p>

            <div className="mt-7 flex items-center gap-3 text-sm font-semibold text-white/90">
              <Link href="/" className="transition hover:text-yellow-200">
                Home
              </Link>
              <span>/</span>
              <span className="text-yellow-200">Shop</span>
            </div>
          </div>

          <div className="hidden h-64 w-64 items-center justify-center rounded-full border border-white/20 bg-white/10 lg:flex">
            <ShoppingCart
              size={110}
              strokeWidth={1.2}
              className="text-white/90"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1650px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#16852B]">
              Our Marketplace
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-[#202820]">
              Shop All Products
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Find everything you need for your daily life.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 min-w-0 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 sm:w-72">
              <Search size={19} className="shrink-0 text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search products..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileFilter(!mobileFilter)}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700 transition hover:border-[#16852B] hover:text-[#16852B] lg:hidden"
            >
              <SlidersHorizontal size={18} />
              Filters
            </button>
          </div>
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[250px_1fr]">
          <aside
            className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm ${
              mobileFilter ? "block" : "hidden lg:block"
            }`}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#202820]">
                Filters
              </h3>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-[#16852B] hover:underline"
              >
                Clear All
              </button>
            </div>

            <div className="mb-7">
              <h4 className="mb-4 text-sm font-bold text-gray-800">
                Categories
              </h4>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => selectCategory("All Products")}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                    activeCategory === "All Products"
                      ? "bg-[#EAF6E8] font-bold text-[#16852B]"
                      : "text-gray-600 hover:bg-gray-50 hover:text-[#16852B]"
                  }`}
                >
                  All Products
                  {activeCategory === "All Products" && (
                    <ArrowRight size={15} />
                  )}
                </button>

                {categories.map((category) => (
                  <button
                    key={category._id}
                    type="button"
                    onClick={() => selectCategory(category._id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      activeCategory === category._id
                        ? "bg-[#EAF6E8] font-bold text-[#16852B]"
                        : "text-gray-600 hover:bg-gray-50 hover:text-[#16852B]"
                    }`}
                  >
                    {category.name}
                    {activeCategory === category._id && (
                      <ArrowRight size={15} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-bold text-gray-800">
                  Maximum Price
                </h4>
                <span className="text-sm font-bold text-[#16852B]">
                  ৳{maxPrice}
                </span>
              </div>

              <input
                type="range"
                min="50"
                max="500"
                step="10"
                value={maxPrice}
                onChange={(event) => {
                  setMaxPrice(Number(event.target.value));
                  setPage(1);
                }}
                className="w-full accent-[#16852B]"
              />

              <div className="mt-2 flex justify-between text-xs text-gray-400">
                <span>৳50</span>
                <span>৳500</span>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-bold text-[#202820]">
                  {products.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-[#202820]">
                  {pagination.total}
                </span>{" "}
                products
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(event) => {
                      setSortBy(event.target.value);
                      setPage(1);
                    }}
                    className="h-10 appearance-none rounded-lg border border-gray-200 bg-[#FAFCF9] py-2 pl-3 pr-9 text-xs font-semibold text-gray-700 outline-none focus:border-[#16852B]"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="low">Price: Low to High</option>
                    <option value="high">Price: High to Low</option>
                  </select>
                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                </div>

                <div className="flex rounded-lg border border-gray-200 p-1">
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                    className={`rounded-md p-2 ${
                      view === "grid"
                        ? "bg-[#EAF6E8] text-[#16852B]"
                        : "text-gray-400"
                    }`}
                  >
                    <Grid2X2 size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    aria-label="List view"
                    className={`rounded-md p-2 ${
                      view === "list"
                        ? "bg-[#EAF6E8] text-[#16852B]"
                        : "text-gray-400"
                    }`}
                  >
                    <List size={17} />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div
                className={
                  view === "grid"
                    ? "grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-4"
                    : "grid grid-cols-1 gap-4"
                }
              >
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-gray-100 bg-white"
                  >
                    <div className="aspect-square animate-pulse bg-gray-100" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
                      <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
                      <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-100 bg-white px-5 py-16 text-center">
                <h3 className="text-lg font-bold text-gray-800">
                  Unable to Load Products
                </h3>
                <p className="mt-2 text-sm text-gray-500">{error}</p>
                <button
                  type="button"
                  onClick={fetchProducts}
                  className="mt-5 rounded-lg bg-[#16852B] px-5 py-2.5 text-sm font-bold text-white"
                >
                  Try Again
                </button>
              </div>
            ) : products.length > 0 ? (
              <div
                className={
                  view === "grid"
                    ? "grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-4"
                    : "grid grid-cols-1 gap-4"
                }
              >
                {products.map((product) => {
                  const discount = product.discount || 0;
                  const finalPrice =
                    product.price * (1 - discount / 100);
                  const image = product.images?.[0] || fallbackImage;
                  const isWishlisted = wishlist.includes(product._id);
                  const isWishlistLoading =
                    wishlistLoading === product._id;

                  return (
                    <article
                      key={product._id}
                      className={`group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                        view === "list" ? "flex flex-col sm:flex-row" : ""
                      }`}
                    >
                      <div
                        className={`relative overflow-hidden bg-[#F7FAF5] ${
                          view === "list"
                            ? "h-48 sm:h-44 sm:w-52 sm:shrink-0"
                            : "aspect-square"
                        }`}
                      >
                        <Link
                          href={`/products/${product._id}`}
                          className="absolute inset-0"
                        >
                          <Image
                            src={image}
                            alt={product.name}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                            className="object-contain p-5 transition duration-500 group-hover:scale-110"
                          />
                        </Link>

                        {discount > 0 && (
                          <span className="absolute left-3 top-3 rounded-md bg-[#E62E20] px-2 py-1 text-[10px] font-bold text-white">
                            {discount}% OFF
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleWishlist(product._id)}
                          disabled={isWishlistLoading}
                          aria-label={
                            isWishlisted
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          title={
                            isWishlisted
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Heart
                            size={17}
                            className={
                              isWishlisted
                                ? "fill-red-500 text-red-500"
                                : "text-gray-500"
                            }
                          />
                        </button>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#16852B]">
                          {product.categoryId?.name || "Grocery"}
                        </p>

                        <Link href={`/products/${product._id}`}>
                          <h3 className="mt-2 line-clamp-2 text-sm font-bold text-[#202820] transition hover:text-[#16852B] sm:text-base">
                            {product.name}
                          </h3>
                        </Link>

                        <p className="mt-2 text-xs text-gray-400">
                          {product.unit}
                        </p>

                        <p className="mt-2 text-xs text-gray-500">
                          {product.stock > 0
                            ? `${product.stock} available`
                            : "Out of stock"}
                        </p>

                        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                          <span className="text-lg font-extrabold text-[#16852B]">
                            ৳{finalPrice.toFixed(2)}
                          </span>
                          {discount > 0 && (
                            <span className="text-xs text-gray-400 line-through">
                              ৳{product.price}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          disabled={
                            product.stock <= 0 ||
                            addingProduct === product._id
                          }
                          className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#16852B]/40 bg-[#EAF6E8] text-xs font-bold text-[#16852B] transition hover:bg-[#16852B] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ShoppingCart size={15} />
                          {addingProduct === product._id
                            ? "Adding..."
                            : product.stock <= 0
                              ? "Out of Stock"
                              : "Add to Cart"}
                        </button>

                        <Link
                          href={`/products/${product._id}`}
                          className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#16852B] text-xs font-bold text-white transition hover:bg-[#116B22]"
                        >
                          View Product
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center">
                <Search size={38} className="mx-auto text-gray-300" />
                <h3 className="mt-4 text-lg font-bold text-gray-800">
                  No Products Found
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Try changing your search or filter options.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-lg bg-[#16852B] px-5 py-2.5 text-sm font-bold text-white"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {!loading && !error && pagination.totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-[#16852B] hover:text-[#16852B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {Array.from(
                  { length: pagination.totalPages },
                  (_, index) => index + 1,
                ).map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`size-10 rounded-lg text-sm font-bold transition ${
                      page === number
                        ? "bg-[#16852B] text-white"
                        : "border border-gray-200 bg-white text-gray-600 hover:border-[#16852B] hover:text-[#16852B]"
                    }`}
                  >
                    {number}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page === pagination.totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-[#16852B] hover:text-[#16852B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function ShopPageInner() {
  const searchParams = useSearchParams();

  return <ShopContent key={searchParams.toString()} />;
}

export default function ShopPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F7FAF5]" />}>
      <ShopPageInner />
    </Suspense>
  );
}
