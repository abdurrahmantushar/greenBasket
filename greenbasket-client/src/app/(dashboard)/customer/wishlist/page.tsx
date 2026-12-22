
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingCart,
  ArrowRight,
  Trash2,
  Star,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";

type WishlistProduct = {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: number;
  image: string;
  inStock: boolean;
};

const initialProducts: WishlistProduct[] = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "Fruits & Vegetables",
    price: 180,
    oldPrice: 220,
    rating: 4.8,
    reviews: 124,
    image: "/images/products/apples.png",
    inStock: true,
  },
  {
    id: 2,
    name: "Organic Fresh Milk",
    category: "Dairy & Eggs",
    price: 95,
    oldPrice: 120,
    rating: 4.9,
    reviews: 98,
    image: "/images/products/fresh-milk.png",
    inStock: true,
  },
  {
    id: 3,
    name: "Fresh Green Broccoli",
    category: "Fruits & Vegetables",
    price: 65,
    oldPrice: 85,
    rating: 4.7,
    reviews: 76,
    image: "/images/products/broccoli.png",
    inStock: true,
  },
  {
    id: 4,
    name: "Fresh Orange Juice",
    category: "Beverages",
    price: 150,
    oldPrice: 180,
    rating: 4.6,
    reviews: 52,
    image: "/images/products/orange-juice.png",
    inStock: false,
  },
];

export default function WishlistPage() {
  const [products, setProducts] = useState(initialProducts);

  const removeProduct = (id: number) => {
    setProducts((current) => current.filter((product) => product.id !== id));
  };

  const addToCart = (product: WishlistProduct) => {
    console.log("Add to cart:", product);
  };

  return (
    <div className="min-h-screen bg-[#f7faf7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1450px]">
        <div className="mb-8">
          <Link
            href="/shop"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#16852B]"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Heart className="fill-[#16852B] text-[#16852B]" size={25} />
                <span className="text-sm font-bold uppercase tracking-wider text-[#16852B]">
                  My Collection
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-[#183B20] sm:text-4xl">
                My Wishlist
              </h1>
              <p className="mt-2 text-sm text-gray-500 sm:text-base">
                Keep your favorite groceries in one place.
              </p>
            </div>

            <div className="rounded-2xl border border-green-100 bg-white px-5 py-3 shadow-sm">
              <p className="text-xs font-medium text-gray-500">Saved Items</p>
              <p className="mt-1 text-2xl font-extrabold text-[#16852B]">
                {products.length}
              </p>
            </div>
          </div>
        </div>

        <AnimatePresence mode="popLayout">
          {products.length > 0 ? (
            <motion.div
              layout
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
            >
              {products.map((product) => (
                <motion.div
                  layout
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25 }}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative flex h-56 items-center justify-center bg-[#f5faf3] p-6">
                    <span className="absolute left-4 top-4 rounded-full bg-[#e6f5e8] px-3 py-1 text-xs font-bold text-[#16852B]">
                      {Math.round(
                        ((product.oldPrice - product.price) /
                          product.oldPrice) *
                          100,
                      )}
                      % OFF
                    </span>

                    <button
                      type="button"
                      onClick={() => removeProduct(product.id)}
                      aria-label="Remove from wishlist"
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-500 shadow-sm transition hover:bg-red-50"
                    >
                      <Heart size={19} className="fill-current" />
                    </button>

                    <Link
                      href={`/products/${product.id}`}
                      className="relative h-40 w-full transition duration-300 group-hover:scale-105"
                    >
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                        className="object-contain"
                      />
                    </Link>

                    {!product.inStock && (
                      <span className="absolute bottom-4 rounded-full bg-gray-800 px-4 py-1.5 text-xs font-semibold text-white">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#16852B]">
                      {product.category}
                    </p>

                    <Link href={`/products/${product.id}`}>
                      <h2 className="line-clamp-1 text-lg font-bold text-[#183B20] transition hover:text-[#16852B]">
                        {product.name}
                      </h2>
                    </Link>

                    <div className="mt-2 flex items-center gap-1.5">
                      <Star
                        size={15}
                        className="fill-amber-400 text-amber-400"
                      />
                      <span className="text-sm font-bold text-gray-700">
                        {product.rating}
                      </span>
                      <span className="text-xs text-gray-400">
                        ({product.reviews} reviews)
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <span className="text-xl font-extrabold text-[#16852B]">
                        ৳{product.price}
                      </span>
                      <span className="text-sm text-gray-400 line-through">
                        ৳{product.oldPrice}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => addToCart(product)}
                        className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#16852B] px-3 text-sm font-bold text-white transition hover:bg-[#116d22] disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        <ShoppingCart size={17} />
                        Add to Cart
                      </button>

                      <button
                        type="button"
                        onClick={() => removeProduct(product.id)}
                        aria-label="Remove product"
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-dashed border-green-200 bg-white px-5 py-12 text-center"
            >
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#edf8ed]">
                <Heart size={42} className="text-[#16852B]" />
              </div>

              <h2 className="mt-6 text-2xl font-extrabold text-[#183B20]">
                Your Wishlist is Empty!
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
                You haven&apos;t saved any favorite products yet. Explore our fresh
                groceries and add your favorites to your wishlist.
              </p>

              <Link
                href="/shop"
                className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-[#16852B] px-7 text-sm font-bold text-white transition hover:bg-[#116d22]"
              >
                <ShoppingBag size={18} />
                Explore Products
                <ArrowRight size={17} />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}