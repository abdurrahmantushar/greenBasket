"use client";

import Image from "next/image";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({ reset }: ErrorProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7FAF5] px-4">
      <div className="flex w-full max-w-md flex-col items-center rounded-3xl border border-green-100 bg-white px-8 py-12 text-center shadow-xl shadow-green-900/5">
        <div className="flex size-28 items-center justify-center rounded-full bg-green-50">
          <Image
            src="/images/logo/GreenBasketLogo.png"
            alt="GreenBasket"
            width={90}
            height={90}
            priority
            className="size-24 object-contain"
          />
        </div>

        <span className="mt-6 rounded-full bg-red-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-red-500">
          Something went wrong
        </span>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-gray-900">
          Oops! Something went wrong
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-6 text-gray-500">
          We couldn't load this page properly. Please try again.
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#16852B] px-8 py-3 text-sm font-bold text-white shadow-lg shadow-green-700/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0D6428] hover:shadow-xl active:translate-y-0"
        >
          Try Again
        </button>

        <p className="mt-6 text-xs text-gray-400">
          GreenBasket — Freshness at Your Doorstep
        </p>
      </div>
    </main>
  );
}