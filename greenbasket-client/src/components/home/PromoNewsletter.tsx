
"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Send, Sparkles } from "lucide-react";

export default function PromoNewsletter() {
  return (
    <section className="mx-auto max-w-[1650px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="group relative flex min-h-[280px] items-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#65A83B] via-[#82BE4D] to-[#B0DC78] p-7 shadow-sm transition-shadow duration-300 hover:shadow-lg sm:p-10">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#E6F5C9]/20 blur-3xl" />

          <div className="relative z-10 w-[62%] sm:w-[60%]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white backdrop-blur-sm sm:text-xs">
              <Sparkles size={13} />
              Save More, Live Better
            </span>

            <h2 className="mt-4 text-3xl font-black leading-[1.15] tracking-tight text-white sm:text-4xl">
              Fresh Deals.
              <br />
              Better Savings.
            </h2>

            <p className="mt-3 max-w-[280px] text-xs leading-6 text-white/90 sm:text-sm">
              Get exclusive offers and amazing discounts on your favorite
              everyday groceries.
            </p>

            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-[#16852B] shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-[#F4FAEF] hover:shadow-lg sm:text-sm"
            >
              Shop Now
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="absolute bottom-0 right-0 h-[85%] w-[43%] sm:right-2 sm:h-[95%] sm:w-[85%]">
            <Image
              src="/images/offers/save-more.png"
              alt="Fresh grocery basket"
              fill
              sizes="(max-width: 768px) 43vw, 340px"
              className="object-contain object-bottom transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

<div className="group relative grid min-h-[280px] grid-cols-2 items-center overflow-hidden rounded-3xl border border-[#E6EFE5] bg-gradient-to-br from-[#F8FCF7] to-[#EDF7ED] p-5 shadow-sm transition-shadow duration-300 hover:shadow-lg sm:p-8">
  <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#D8EED5]/50 blur-3xl" />
  <div className="absolute -bottom-20 left-0 h-48 w-48 rounded-full bg-white/80 blur-3xl" />

  <div className="relative z-10 min-w-0">
    <span className="inline-flex items-center rounded-full bg-[#16852B]/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#16852B] sm:text-xs">
      Stay Updated
    </span>

    <h2 className="mt-4 text-xl font-black leading-tight tracking-tight text-[#202820] sm:text-3xl">
      Fresh News,
      <br />
      Fresh Offers!
    </h2>

    <p className="mt-3 text-xs leading-6 text-gray-500 sm:text-sm">
      Subscribe to our newsletter for the latest updates, special offers and exclusive deals.
    </p>

    <form
      className="mt-5 flex w-full flex-col gap-2 rounded-xl border border-gray-200 bg-white p-2 shadow-sm transition-all duration-300 focus-within:border-[#16852B] focus-within:ring-4 focus-within:ring-[#16852B]/10 sm:flex-row sm:items-center"
      onSubmit={(e) => e.preventDefault()}
    >
      <input
        type="email"
        placeholder="Enter your email"
        aria-label="Email address"
        required
        className="min-w-0 flex-1 bg-transparent px-2 py-2 text-xs text-gray-700 outline-none placeholder:text-gray-400 sm:text-sm"
      />

      <button
        type="submit"
        aria-label="Subscribe to newsletter"
        className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#16852B] px-3 py-2.5 text-xs font-bold text-white transition-all duration-300 hover:bg-[#116B22] sm:px-4 sm:text-sm"
      >
        <span>Subscribe</span>
        <Send size={14} />
      </button>
    </form>

    <p className="mt-3 text-[10px] font-medium text-gray-400 sm:text-xs">
      No spam. Just fresh updates and great deals.
    </p>
  </div>

<div className="relative z-10 flex h-[220px] w-full items-center justify-center sm:h-[250px] sm:ml-15 sm:mt-10">
  <Image
    src="/images/offers/newsletter.png"
    alt="Newsletter illustration"
    fill
    sizes="(max-width: 768px) 45vw, 300px"
    className="scale-125 object-contain object-center transition-transform duration-500 group-hover:scale-[1.35]"
  />
</div>
</div>
      </div>
    </section>
  );
}
