"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Home,
  Leaf,
  Search,
  ShoppingBasket,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7FAF5] px-4 py-16">
      <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[#16852B]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 size-80 rounded-full bg-[#16852B]/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto w-full max-w-2xl text-center"
      >
        <div className="mx-auto mb-8 flex size-24 items-center justify-center rounded-[2rem] bg-white shadow-lg shadow-green-900/5">
          <div className="relative">
            <ShoppingBasket size={46} className="text-[#16852B]" strokeWidth={1.5} />
            <Leaf
              size={19}
              className="absolute -right-3 -top-3 rotate-[-25deg] text-[#65A844]"
            />
          </div>
        </div>

        <p className="text-sm font-extrabold uppercase tracking-[0.3em] text-[#16852B]">
          Oops! Something went wrong
        </p>

        <h1 className="mt-4 text-8xl font-black tracking-tight text-[#16852B] sm:text-9xl">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-extrabold text-[#202820] sm:text-3xl">
          Page Not Found
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500 sm:text-base">
          Looks like this page went missing from our basket!
          Don't worry, there's plenty of fresh and healthy
          goodness waiting for you.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#16852B] px-7 text-sm font-bold text-white shadow-lg shadow-green-800/15 transition hover:-translate-y-1 hover:bg-[#116B22]"
          >
            <Home size={17} />
            Back to Home
            <ArrowRight size={16} />
          </Link>

          <Link
            href="/shop"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#16852B]/20 bg-white px-7 text-sm font-bold text-[#16852B] transition hover:-translate-y-1 hover:border-[#16852B] hover:bg-[#EAF6E8]"
          >
            <Search size={17} />
            Explore Products
          </Link>
        </div>

        <div className="mt-12 flex items-center justify-center gap-2 text-xs font-medium text-gray-400">
          <Leaf size={14} className="text-[#16852B]" />
          Freshness is just one click away!
        </div>
      </motion.div>
    </main>
  );
}