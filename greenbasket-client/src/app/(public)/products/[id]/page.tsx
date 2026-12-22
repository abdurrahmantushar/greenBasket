"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Leaf,
  RotateCcw,
  ChevronRight,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: number;
  stock: number;
  unit: string;
  discount: string;
  description: string;
  highlights: string[];
  image: string;
};

const products: Product[] = [
  {
    id: "1",
    name: "Fresh Red Apples",
    category: "Fruits & Vegetables",
    price: 180,
    oldPrice: 220,
    rating: 4.8,
    reviews: 124,
    stock: 45,
    unit: "1 kg",
    discount: "18% OFF",
    description:
      "Enjoy the naturally sweet and refreshing taste of our premium fresh red apples. Carefully selected from trusted farms, these apples are packed with essential nutrients, vitamins, and antioxidants. Perfect for healthy snacking, fresh juices, salads, and everyday meals.",
    highlights: [
      "100% Fresh and Natural",
      "Rich in Vitamins and Antioxidants",
      "Carefully Selected Quality",
      "Perfect for Daily Healthy Snacking",
    ],
    image: "/images/products/apples.png",
  },
  {
    id: "2",
    name: "Organic Fresh Milk",
    category: "Dairy & Eggs",
    price: 90,
    oldPrice: 110,
    rating: 4.9,
    reviews: 98,
    stock: 60,
    unit: "1 Liter",
    discount: "18% OFF",
    description:
      "Pure and creamy farm-fresh milk sourced from trusted local producers. Ideal for tea, coffee, breakfast cereals, and everyday cooking.",
    highlights: [
      "Sourced from Trusted Farms",
      "Rich and Creamy Taste",
      "Great for Daily Use",
      "Carefully Packed for Freshness",
    ],
    image: "/images/products/fresh-milk.png",
  },
  {
    id: "3",
    name: "Fresh Green Broccoli",
    category: "Fruits & Vegetables",
    price: 120,
    oldPrice: 150,
    rating: 4.7,
    reviews: 76,
    stock: 35,
    unit: "500 gm",
    discount: "20% OFF",
    description:
      "Crisp, green broccoli packed with nutrients and flavor. A healthy addition to stir-fries, salads, soups, and everyday meals.",
    highlights: [
      "Fresh and Crisp",
      "Nutrient Rich",
      "Carefully Selected",
      "Perfect for Healthy Meals",
    ],
    image: "/images/products/broccoli.png",
  },
  {
    id: "4",
    name: "Fresh Orange Juice",
    category: "Beverages",
    price: 140,
    oldPrice: 170,
    rating: 4.6,
    reviews: 85,
    stock: 50,
    unit: "1 Liter",
    discount: "17% OFF",
    description:
      "Refreshing orange juice made from quality oranges for a bright, natural taste. A great choice for breakfast and anytime refreshment.",
    highlights: [
      "Refreshing Citrus Taste",
      "Great for Breakfast",
      "Quality Ingredients",
      "Ready to Serve",
    ],
    image: "/images/products/orange-juice.png",
  },
];

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const product = products.find((item) => item.id === params.id);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [isWishlisted, setIsWishlisted] = useState(false);

  if (!product) {
    return (
      <main className="min-h-screen bg-[#F7FAF5]">
        <div className="mx-auto max-w-[1450px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm">
            <h1 className="text-2xl font-extrabold text-[#202820]">Product not found</h1>
            <p className="mt-3 text-sm text-gray-500">
              The product you are looking for is not available in this demo catalog.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#16852B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#116B22]"
            >
              <ArrowLeft size={16} />
              Back to Shop
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const relatedProducts = products.filter((item) => item.id !== product.id).slice(0, 4);

  return (
    <main className="min-h-screen bg-[#F7FAF5]">
      <div className="mx-auto max-w-[1450px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-gray-400">
          <Link href="/" className="transition hover:text-[#16852B]">
            Home
          </Link>
          <ChevronRight size={15} />
          <Link href="/shop" className="transition hover:text-[#16852B]">
            Shop
          </Link>
          <ChevronRight size={15} />
          <span className="text-gray-600">{product.name}</span>
        </div>

        <section className="grid gap-10 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:gap-14 lg:p-10">
          <div>
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-[#F7FAF5]">
              <span className="absolute left-5 top-5 z-10 rounded-lg bg-[#E62E20] px-3 py-1.5 text-xs font-bold text-white">
                {product.discount}
              </span>

              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-8 sm:p-12"
              />

              <button
                type="button"
                onClick={() => setIsWishlisted(!isWishlisted)}
                aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
                aria-pressed={isWishlisted}
                className="absolute right-5 top-5 z-10 flex size-11 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110"
              >
                <Heart
                  size={20}
                  className={isWishlisted ? "fill-red-500 text-red-500" : "text-gray-500"}
                />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-[#F7FAF5] p-2 ${
                    item === 1 ? "border-[#16852B]" : "border-transparent"
                  }`}
                >
                  <Image
                    src={product.image}
                    alt={`${product.name} view ${item}`}
                    fill
                    sizes="100px"
                    className="object-contain p-2"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Leaf size={16} className="text-[#16852B]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#16852B]">
                {product.category}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#202820] sm:text-4xl lg:text-5xl">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Star size={17} className="fill-amber-400 text-amber-400" />
                <span className="text-sm font-bold text-gray-700">{product.rating}</span>
              </div>
              <span className="text-sm text-gray-400">({product.reviews} Customer Reviews)</span>
              <span className="h-4 w-px bg-gray-200" />
              <span className="text-sm font-semibold text-[#16852B]">In Stock ({product.stock})</span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-b border-gray-100 pb-7">
              <span className="text-3xl font-extrabold text-[#16852B]">৳{product.price}</span>
              <span className="text-lg text-gray-400 line-through">৳{product.oldPrice}</span>
              <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-[#E62E20]">
                Save ৳{product.oldPrice - product.price}
              </span>
              <span className="text-sm text-gray-400">/ {product.unit}</span>
            </div>

            <p className="mt-7 text-sm leading-8 text-gray-500">{product.description}</p>

            <div className="mt-6 space-y-3">
              {product.highlights.map((highlight) => (
                <div key={highlight} className="flex items-center gap-3">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EAF6E8] text-[#16852B]">
                    <Check size={13} />
                  </span>
                  <span className="text-sm font-medium text-gray-600">{highlight}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex h-12 items-center rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-11 items-center justify-center text-gray-500 transition hover:text-[#16852B]"
                >
                  <Minus size={17} />
                </button>
                <span className="min-w-9 text-center text-sm font-bold text-gray-800">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.min(product.stock, prev + 1))}
                  aria-label="Increase quantity"
                  className="flex h-full w-11 items-center justify-center text-gray-500 transition hover:text-[#16852B]"
                >
                  <Plus size={17} />
                </button>
              </div>

              <button
                type="button"
                disabled
                title="Cart coming soon"
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#16852B]/40 bg-gray-50 px-5 text-sm font-bold text-[#16852B]/60"
              >
                <ShoppingCart size={18} />
                Add to Cart
              </button>

              <button
                type="button"
                disabled
                title="Checkout coming soon"
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#16852B]/40 px-5 text-sm font-bold text-[#16852B]/60"
              >
                Buy Now
                <ArrowRight size={17} />
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-400">Cart and checkout actions are UI-only in this demo.</p>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-gray-100 pt-7">
              <div className="text-center">
                <Truck size={22} className="mx-auto text-[#16852B]" />
                <p className="mt-2 text-[11px] font-bold text-gray-700 sm:text-xs">Fast Delivery</p>
              </div>
              <div className="text-center">
                <ShieldCheck size={22} className="mx-auto text-[#16852B]" />
                <p className="mt-2 text-[11px] font-bold text-gray-700 sm:text-xs">Secure Payment</p>
              </div>
              <div className="text-center">
                <RotateCcw size={22} className="mx-auto text-[#16852B]" />
                <p className="mt-2 text-[11px] font-bold text-gray-700 sm:text-xs">Easy Returns</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap gap-6 border-b border-gray-100">
            {[
              { id: "description", label: "Description" },
              { id: "information", label: "Product Information" },
              { id: "reviews", label: `Reviews (${product.reviews})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 pb-4 text-sm font-bold transition ${
                  activeTab === tab.id
                    ? "border-[#16852B] text-[#16852B]"
                    : "border-transparent text-gray-400 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-6">
            {activeTab === "description" && (
              <div>
                <h3 className="text-lg font-extrabold text-[#202820]">About This Product</h3>
                <p className="mt-3 max-w-4xl text-sm leading-8 text-gray-500">{product.description}</p>
              </div>
            )}

            {activeTab === "information" && (
              <div className="max-w-2xl space-y-4">
                {[
                  ["Product Name", product.name],
                  ["Category", product.category],
                  ["Weight", product.unit],
                  ["Availability", `In Stock (${product.stock})`],
                  ["Product Quality", "Fresh and Natural"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 border-b border-gray-100 pb-3 text-sm">
                    <span className="font-semibold text-gray-600">{label}</span>
                    <span className="text-right text-gray-500">{value}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="py-5 text-center">
                <Star size={35} className="mx-auto fill-amber-400 text-amber-400" />
                <h3 className="mt-3 text-lg font-bold text-[#202820]">Customer Reviews</h3>
                <p className="mt-2 text-sm text-gray-500">Customer review information will appear here.</p>
              </div>
            )}
          </div>
        </section>

        <section className="mt-14 pb-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#16852B]">You May Also Like</p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#202820] sm:text-3xl">Related Products</h2>
            </div>

            <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-bold text-[#16852B] transition hover:gap-3">
              View All <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Link href={`/products/${item.id}`} className="relative block aspect-square overflow-hidden bg-[#F7FAF5]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-contain p-5 transition duration-500 group-hover:scale-110"
                  />
                </Link>

                <div className="p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#16852B]">{item.category}</p>
                  <Link href={`/products/${item.id}`}>
                    <h3 className="mt-2 line-clamp-2 text-sm font-bold text-gray-800 transition hover:text-[#16852B]">
                      {item.name}
                    </h3>
                  </Link>

                  <div className="mt-2 flex items-center gap-1">
                    <Star size={13} className="fill-amber-400 text-amber-400" />
                    <span className="text-xs font-semibold text-gray-600">{item.rating}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-base font-extrabold text-[#16852B]">৳{item.price}</span>
                    <span className="text-xs text-gray-400 line-through">৳{item.oldPrice}</span>
                  </div>

                  <Link
                    href={`/products/${item.id}`}
                    className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-[#EAF6E8] text-xs font-bold text-[#16852B] transition hover:bg-[#16852B] hover:text-white"
                  >
                    View Details <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="pb-8">
          <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-[#16852B]">
            <ArrowLeft size={17} />
            Back to Shop
          </Link>
        </div>
      </div>
    </main>
  );
}
