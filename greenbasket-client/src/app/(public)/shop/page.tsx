"use client";

import { Suspense, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Heart,
  ShoppingCart,
  Star,
  ChevronDown,
  Grid2X2,
  List,
  ArrowRight,
  Leaf,
} from "lucide-react";

const categories = [
  "All Products",
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Meat & Fish",
  "Bakery & Snacks",
  "Beverages",
  "Rice & Pulses",
  "Personal Care",
  "Household Care",
];

const products = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "Fruits & Vegetables",
    price: 180,
    oldPrice: 220,
    rating: 4.8,
    reviews: 124,
    image: "/images/products/apples.png",
    unit: "1 kg",
    discount: "18% OFF",
  },
  {
    id: 2,
    name: "Organic Fresh Milk",
    category: "Dairy & Eggs",
    price: 90,
    oldPrice: 110,
    rating: 4.9,
    reviews: 98,
    image: "/images/products/fresh-milk.png",
    unit: "1 Liter",
    discount: "18% OFF",
  },
  {
    id: 3,
    name: "Fresh Green Broccoli",
    category: "Fruits & Vegetables",
    price: 120,
    oldPrice: 150,
    rating: 4.7,
    reviews: 76,
    image: "/images/products/broccoli.png",
    unit: "500 gm",
    discount: "20% OFF",
  },
  {
    id: 4,
    name: "Fresh Orange Juice",
    category: "Beverages",
    price: 140,
    oldPrice: 170,
    rating: 4.6,
    reviews: 85,
    image: "/images/products/orange-juice.png",
    unit: "1 Liter",
    discount: "17% OFF",
  },
  {
    id: 5,
    name: "Fresh Seasonal Fruits",
    category: "Fruits & Vegetables",
    price: 250,
    oldPrice: 300,
    rating: 4.8,
    reviews: 65,
    image: "/images/products/apples.png",
    unit: "1 kg",
    discount: "17% OFF",
  },
  {
    id: 6,
    name: "Pure Farm Milk",
    category: "Dairy & Eggs",
    price: 110,
    oldPrice: 130,
    rating: 4.7,
    reviews: 54,
    image: "/images/products/fresh-milk.png",
    unit: "1 Liter",
    discount: "15% OFF",
  },
  {
    id: 7,
    name: "Organic Green Vegetables",
    category: "Fruits & Vegetables",
    price: 160,
    oldPrice: 190,
    rating: 4.8,
    reviews: 92,
    image: "/images/products/broccoli.png",
    unit: "1 kg",
    discount: "16% OFF",
  },
  {
    id: 8,
    name: "Natural Orange Drink",
    category: "Beverages",
    price: 130,
    oldPrice: 160,
    rating: 4.5,
    reviews: 43,
    image: "/images/products/orange-juice.png",
    unit: "1 Liter",
    discount: "19% OFF",
  },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const searchParam = searchParams.get("search") ?? "";
  const initialCategory = categoryParam && categories.includes(categoryParam) ? categoryParam : "All Products";

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [search, setSearch] = useState(searchParam);
  const [sortBy, setSortBy] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(500);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [mobileFilter, setMobileFilter] = useState(false);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesCategory =
        activeCategory === "All Products" || product.category === activeCategory;

      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesPrice = product.price <= maxPrice;

      return matchesCategory && matchesSearch && matchesPrice;
    });

    if (sortBy === "low") result.sort((a, b) => a.price - b.price);
    if (sortBy === "high") result.sort((a, b) => b.price - a.price);
    if (sortBy === "rating") result.sort((a, b) => b.rating - a.rating);

    return result;
  }, [activeCategory, search, sortBy, maxPrice]);

  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const safePage = Math.min(page, totalPages);
  const currentProducts = filteredProducts.slice((safePage - 1) * perPage, safePage * perPage);

  const selectCategory = (category: string) => {
    setActiveCategory(category);
    setPage(1);
  };

  const toggleWishlist = (id: number) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
              Discover fresh groceries, everyday essentials, and amazing deals
              all in one place. Quality products delivered to your doorstep.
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
            <ShoppingCart size={110} strokeWidth={1.2} className="text-white/90" />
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
                onChange={(e) => {
                  setSearch(e.target.value);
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
              <h3 className="text-lg font-extrabold text-[#202820]">Filters</h3>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("All Products");
                  setMaxPrice(500);
                  setSearch("");
                  setPage(1);
                }}
                className="text-xs font-bold text-[#16852B] hover:underline"
              >
                Clear All
              </button>
            </div>

            <div className="mb-7">
              <h4 className="mb-4 text-sm font-bold text-gray-800">Categories</h4>

              <div className="space-y-1.5">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => selectCategory(category)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      activeCategory === category
                        ? "bg-[#EAF6E8] font-bold text-[#16852B]"
                        : "text-gray-600 hover:bg-gray-50 hover:text-[#16852B]"
                    }`}
                  >
                    {category}
                    {activeCategory === category && <ArrowRight size={15} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-bold text-gray-800">Price Range</h4>
                <span className="text-sm font-bold text-[#16852B]">৳{maxPrice}</span>
              </div>

              <input
                type="range"
                min="50"
                max="500"
                step="10"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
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
                Showing <span className="font-bold text-[#202820]">{currentProducts.length}</span> of{" "}
                <span className="font-bold text-[#202820]">{filteredProducts.length}</span> products
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="h-10 appearance-none rounded-lg border border-gray-200 bg-[#FAFCF9] py-2 pl-3 pr-9 text-xs font-semibold text-gray-700 outline-none focus:border-[#16852B]"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="low">Price: Low to High</option>
                    <option value="high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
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
                      view === "grid" ? "bg-[#EAF6E8] text-[#16852B]" : "text-gray-400"
                    }`}
                  >
                    <Grid2X2 size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    aria-label="List view"
                    className={`rounded-md p-2 ${
                      view === "list" ? "bg-[#EAF6E8] text-[#16852B]" : "text-gray-400"
                    }`}
                  >
                    <List size={17} />
                  </button>
                </div>
              </div>
            </div>

            {currentProducts.length > 0 ? (
              <div
                className={
                  view === "grid"
                    ? "grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-4"
                    : "grid grid-cols-1 gap-4"
                }
              >
                {currentProducts.map((product) => (
                  <article
                    key={product.id}
                    className={`group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                      view === "list" ? "flex flex-col sm:flex-row" : ""
                    }`}
                  >
                    <div
                      className={`relative overflow-hidden bg-[#F7FAF5] ${
                        view === "list" ? "h-48 sm:h-44 sm:w-52 sm:shrink-0" : "aspect-square"
                      }`}
                    >
                      <Link href={`/products/${product.id}`} className="absolute inset-0">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                          className="object-contain p-5 transition duration-500 group-hover:scale-110"
                        />
                      </Link>

                      <span className="absolute left-3 top-3 rounded-md bg-[#E62E20] px-2 py-1 text-[10px] font-bold text-white">
                        {product.discount}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label="Toggle wishlist"
                        className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-110"
                      >
                        <Heart
                          size={17}
                          className={
                            wishlist.includes(product.id)
                              ? "fill-red-500 text-red-500"
                              : "text-gray-500"
                          }
                        />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#16852B]">
                        {product.category}
                      </p>

                      <Link href={`/products/${product.id}`}>
                        <h3 className="mt-2 line-clamp-2 text-sm font-bold text-[#202820] transition hover:text-[#16852B] sm:text-base">
                          {product.name}
                        </h3>
                      </Link>

                      <div className="mt-2 flex items-center gap-1.5">
                        <Star size={14} className="fill-amber-400 text-amber-400" />
                        <span className="text-xs font-bold text-gray-700">{product.rating}</span>
                        <span className="text-xs text-gray-400">({product.reviews} reviews)</span>
                      </div>

                      <p className="mt-2 text-xs text-gray-400">{product.unit}</p>

                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                        <span className="text-lg font-extrabold text-[#16852B]">৳{product.price}</span>
                        <span className="text-xs text-gray-400 line-through">৳{product.oldPrice}</span>
                      </div>

                      <button
                        type="button"
                        disabled
                        title="Cart coming soon"
                        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#16852B]/40 bg-gray-50 text-xs font-bold text-[#16852B]/60"
                      >
                        <ShoppingCart size={15} />
                        Add to Cart
                      </button>

                      <Link
                        href={`/products/${product.id}`}
                        className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#16852B] text-xs font-bold text-white transition hover:bg-[#116B22]"
                      >
                        View Product
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center">
                <Search size={38} className="mx-auto text-gray-300" />
                <h3 className="mt-4 text-lg font-bold text-gray-800">No Products Found</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Try changing your search or filter options.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All Products");
                    setMaxPrice(500);
                    setPage(1);
                  }}
                  className="mt-5 rounded-lg bg-[#16852B] px-5 py-2.5 text-sm font-bold text-white"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {filteredProducts.length > perPage && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-[#16852B] hover:text-[#16852B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`size-10 rounded-lg text-sm font-bold transition ${
                      safePage === number
                        ? "bg-[#16852B] text-white"
                        : "border border-gray-200 bg-white text-gray-600 hover:border-[#16852B] hover:text-[#16852B]"
                    }`}
                  >
                    {number}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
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
