"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";

export default function PromoNewsletter() {
  return (
    <section className="mx-auto max-w-[1650px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="relative flex min-h-[240px] items-center overflow-hidden rounded-2xl bg-gradient-to-r from-[#75B843] to-[#A5D66D] p-6 sm:p-8">
          <div className="relative z-10 max-w-[65%]">
            <span className="text-xs font-extrabold uppercase tracking-widest text-white/90">
              Save More
            </span>

            <h2 className="mt-2 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              With GreenBasket
            </h2>

            <p className="mt-3 text-xs leading-6 text-white/90 sm:text-sm">
              Get exclusive offers &amp; discounts on your favorite products.
            </p>

            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[#16852B] transition hover:bg-[#F0F8E9]"
            >
              Shop Now <ArrowRight size={16} />
            </Link>
          </div>

          <div className="absolute bottom-0 right-0 h-[85%] w-[45%] sm:w-[48%]">
            <Image
              src="/images/offers/save-more.png"
              alt="Fresh grocery basket"
              fill
              sizes="(max-width: 768px) 45vw, 300px"
              className="object-contain object-bottom"
            />
          </div>
        </div>

        <div className="relative flex min-h-[240px] items-center overflow-hidden rounded-2xl border border-gray-100 bg-[#F5FAF6] p-6 sm:p-8">
          <div className="relative z-10 w-[65%]">
            <h2 className="text-xl font-extrabold text-[#202820] sm:text-2xl">
              Subscribe to our Newsletter
            </h2>

            <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
              Get the latest updates, offers and more.
            </p>

            <form
              className="mt-5 flex max-w-[380px] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Email address"
                required
                className="min-w-0 flex-1 px-3 py-3 text-xs text-gray-700 outline-none sm:text-sm"
              />

              <button
                type="submit"
                className="flex items-center gap-1.5 bg-[#16852B] px-4 text-xs font-bold text-white transition hover:bg-[#116B22] sm:text-sm"
              >
                Subscribe <Send size={14} />
              </button>
            </form>
          </div>

          <div className="absolute bottom-4 right-2 h-[75%] w-[34%] sm:right-4 sm:w-[35%]">
            <Image
              src="/images/offers/newsletter.png"
              alt="Newsletter illustration"
              fill
              sizes="(max-width: 768px) 35vw, 250px"
              className="object-contain object-bottom"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
