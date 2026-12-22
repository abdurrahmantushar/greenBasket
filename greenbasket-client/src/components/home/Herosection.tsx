"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Leaf,
} from "lucide-react";

const slides = [
  {
    badge: "100% Fresh & Organic",
    title: "Fresh Groceries Delivered to",
    highlight: "Your Home",
    description:
      "Your one-stop solution for all daily essentials. Fresh products, best quality & fast delivery.",
    image: "/images/banners/hero-grocery.png",
    alt: "Fresh groceries in a basket",
    discount: "30%",
    button: "Shop Now",
    secondary: "Explore Offers",
    secondaryHref: "/shop?deals=true",
  },
  {
    badge: "Healthy Living Starts Here",
    title: "Eat Fresh, Stay Healthy",
    highlight: "Every Day",
    description:
      "Discover fresh fruits and vegetables carefully selected for your healthy lifestyle.",
    image: "/images/banners/hero-fruits.png",
    alt: "Fresh fruits selection",
    discount: "25%",
    button: "Explore Products",
    secondary: "View Categories",
    secondaryHref: "/shop?categories=true",
  },
  {
    badge: "Fast & Reliable Delivery",
    title: "Your Daily Needs",
    highlight: "At Your Doorstep",
    description:
      "Save time and enjoy hassle-free grocery shopping with our convenient home delivery.",
    image: "/images/banners/hero-delivery.png",
    alt: "Grocery delivery van",
    discount: "20%",
    button: "Order Now",
    secondary: "Learn More",
    secondaryHref: "/shop",
  },
];

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setActiveSlide(
      (prev) => (prev - 1 + slides.length) % slides.length
    );
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const slide = slides[activeSlide];

  return (
    <section className="mx-auto max-w-[1650px] px-4 pt-5 sm:px-6 lg:px-8">
      <div className="relative min-h-[480px] overflow-hidden rounded-[28px] bg-[#f2f9ec] sm:min-h-[500px] lg:min-h-[530px]">

        <div className="pointer-events-none absolute -right-10 top-10 h-80 w-80 rounded-full bg-green-100/70 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-52 w-52 rounded-full bg-yellow-100/50 blur-3xl" />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="relative grid min-h-[480px] items-center gap-6 px-7 py-12 sm:min-h-[500px] sm:px-12 lg:min-h-[530px] lg:grid-cols-2 lg:px-16"
          >
            <div className="relative z-10 flex flex-col items-start">
              <motion.span
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#e1f3d9] px-4 py-2 text-xs font-bold text-[#16852B] sm:text-sm"
              >
                <Leaf size={16} />
                {slide.badge}
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="max-w-xl text-4xl font-extrabold leading-[1.2] tracking-tight text-[#19291c] sm:text-5xl lg:text-[52px]"
              >
                {slide.title}{" "}
                <span className="text-[#16852B]">
                  {slide.highlight}
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="mt-5 max-w-lg text-sm leading-7 text-gray-600 sm:text-base"
              >
                {slide.description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="mt-7 flex flex-wrap gap-3"
              >
                <Link
                  href="/shop"
                  className="group flex items-center gap-2 rounded-xl bg-[#16852B] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-green-700/20 transition hover:-translate-y-1 hover:bg-green-800"
                >
                  {slide.button}
                  <ArrowRight
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href={slide.secondaryHref}
                  className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-semibold text-gray-800 shadow-sm transition hover:-translate-y-1 hover:border-green-600 hover:text-green-700"
                >
                  {slide.secondary}
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 }}
                className="mt-10 grid grid-cols-3 gap-4 sm:gap-7"
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e1f3d9] text-green-700">
                    <Truck size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 sm:text-sm">
                      Free Delivery
                    </p>
                    <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                      Over ৳999
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e1f3d9] text-green-700">
                    <ShieldCheck size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 sm:text-sm">
                      Best Quality
                    </p>
                    <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                      Fresh Products
                    </p>
                  </div>
                </div>

                <div className="hidden items-center gap-2 sm:flex">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e1f3d9] text-green-700">
                    <RefreshCw size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 sm:text-sm">
                      Easy Returns
                    </p>
                    <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                      Within 7 days
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, x: 30 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative mx-auto flex w-full max-w-[500px] items-center justify-center"
            >
              <div className="absolute h-[280px] w-[280px] rounded-full bg-[#e4f3d9] sm:h-[380px] sm:w-[380px]" />

              <div className="relative z-10 h-[280px] w-full sm:h-[390px]">
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  preload={activeSlide === 0}
                  fetchPriority={activeSlide === 0 ? "high" : "auto"}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain drop-shadow-xl"
                />
              </div>

              <div className="absolute right-0 top-0 z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full bg-white shadow-lg sm:right-2 sm:top-3 sm:h-24 sm:w-24">
                <span className="text-[10px] font-medium text-gray-500">
                  UP TO
                </span>
                <span className="text-2xl font-extrabold text-[#16852B]">
                  {slide.discount}
                </span>
                <span className="text-xs font-bold text-[#16852B]">
                  OFF
                </span>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-green-700 hover:text-white sm:left-4 sm:h-12 sm:w-12"
        >
          <ChevronLeft size={23} />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-green-700 hover:text-white sm:right-4 sm:h-12 sm:w-12"
        >
          <ChevronRight size={23} />
        </button>

        <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
          {slides.map((item, index) => (
            <button
              key={item.badge}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2.5 rounded-full transition-all ${
                activeSlide === index
                  ? "w-8 bg-[#16852B]"
                  : "w-2.5 bg-gray-300 hover:bg-green-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
