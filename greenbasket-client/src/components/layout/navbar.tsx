"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Search,
  Heart,
  ShoppingCart,
  UserRound,
  MapPin,
  ChevronDown,
  Menu,
  X,
  Gift,
  Truck,
  Leaf,
} from "lucide-react";
import Image from "next/image";
import CartDrawer from "@/components/cart/cart-drawer";
import { useCart } from "@/components/cart/cart-context";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Stores", href: "/" },
  { name: "Deals", href: "/shop" },
  { name: "About Us", href: "/" },
  { name: "Contact Us", href: "/" },
];

const categories = [
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Meat & Fish",
  "Bakery & Snacks",
  "Beverages",
  "Rice & Pulses",
  "Personal Care",
  "Household Care",
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-sm">
      <div className="bg-[#16852B] px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
        <div className="flex items-center justify-center gap-2">
          <Leaf size={15} />
          <span>Free Delivery on orders over ৳999</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">Fresh Groceries, Happy Life</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[96px] items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <div className="flex h-20 w-20 items-center justify-center">
              <Image
                src="/images/logo/GreenBasketLogo.png"
                alt="GreenBasket Logo"
                width={85}
                height={85}
                className="h-[85px] w-[85px] object-contain"
              />
            </div>

            <div>
              <Image
                src="/images/logo/GreenBasket.png"
                alt="GreenBasket"
                width={170}
                height={130}
                className="h-auto w-[155px] object-contain"
              />
            </div>
          </Link>

          <div className="hidden flex-1 items-center gap-3 lg:flex lg:max-w-[650px]">
            <div className="relative">
              <button
                type="button"
                onClick={() => setCategoryOpen(!categoryOpen)}
                className="flex h-12 items-center gap-2 rounded-full border border-gray-200 px-5 text-base font-medium text-gray-700 transition hover:border-green-600"
              >
                All Categories
                <ChevronDown size={18} />
              </button>

              {categoryOpen && (
                <div className="absolute left-0 top-14 z-50 w-60 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl">
                  {categories.map((category) => (
                    <Link
                      key={category}
                      href={`/shop?category=${encodeURIComponent(category)}`}
                      onClick={() => setCategoryOpen(false)}
                      className="block px-4 py-3 text-sm text-gray-600 transition hover:bg-green-50 hover:text-green-700"
                    >
                      {category}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <form
              action="/shop"
              method="GET"
              className="flex h-12 flex-1 items-center overflow-hidden rounded-full border border-gray-200 bg-white transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100"
            >
              <input
                type="search"
                name="search"
                placeholder="Search for products, categories or stores..."
                className="h-full min-w-0 flex-1 px-5 text-base text-gray-700 outline-none placeholder:text-gray-400"
              />

              <button
                type="submit"
                aria-label="Search"
                className="flex h-full w-14 items-center justify-center bg-[#16852B] text-white transition hover:bg-green-800"
              >
                <Search size={22} />
              </button>
            </form>
          </div>

          <div className="hidden items-center gap-8 md:flex">
            <Link
              href="/shop"
              className="flex flex-col items-center gap-1.5 text-gray-700 transition hover:text-green-700"
            >
              <Gift size={24} />
              <span className="text-sm font-medium">Deals</span>
            </Link>

            <Link
              href="/customer/wishlist"
              className="relative flex flex-col items-center gap-1.5 text-gray-700 transition hover:text-green-700"
            >
              <Heart size={24} />
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-[11px] text-white">
                0
              </span>
              <span className="text-sm font-medium">Wishlist</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open cart"
              className="relative flex flex-col items-center gap-1.5 text-gray-700 transition hover:text-green-700"
            >
              <ShoppingCart size={24} />
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-[11px] text-white">
                {itemCount}
              </span>
              <span className="text-sm font-medium">Cart</span>
            </button>

            <Link
              href="/login"
              className="flex flex-col items-center gap-1.5 text-gray-700 transition hover:text-green-700"
            >
              <UserRound size={24} />
              <span className="text-sm font-medium">Login</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="rounded-lg p-2.5 text-gray-700 transition hover:bg-green-50 hover:text-green-700 md:hidden"
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        <div className="hidden items-center justify-between border-t border-gray-100 py-3 md:flex">
          <div className="flex items-center gap-8">
            <div className="group relative">
              <button
                type="button"
                className="flex items-center gap-2 rounded-lg bg-[#16852B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
              >
                <Menu size={17} />
                Categories
                <ChevronDown size={15} />
              </button>

              <div className="invisible absolute left-0 top-full z-50 mt-2 w-60 rounded-xl border border-gray-100 bg-white py-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                {categories.map((category) => (
                  <Link
                    key={category}
                    href={`/shop?category=${encodeURIComponent(category)}`}
                    className="block px-4 py-2.5 text-sm text-gray-600 transition hover:bg-green-50 hover:text-green-700"
                  >
                    {category}
                  </Link>
                ))}
              </div>
            </div>

            <nav className="flex items-center gap-7">
              {navLinks.map((link, index) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium transition hover:text-green-700 ${
                    index === 0
                      ? "border-b-2 border-green-700 pb-1 text-green-700"
                      : "text-gray-700"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>

          <button
            type="button"
            className="flex items-center gap-2 text-sm text-gray-700 transition hover:text-green-700"
          >
            <MapPin size={18} className="text-green-700" />
            <span>Deliver to</span>
            <span className="font-semibold text-green-700">Select Location</span>
            <ChevronDown size={14} />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-gray-100 py-4 md:hidden">
            <form
              action="/shop"
              method="GET"
              className="mb-4 flex h-11 overflow-hidden rounded-lg border border-gray-200"
            >
              <input
                type="search"
                name="search"
                placeholder="Search groceries..."
                className="min-w-0 flex-1 px-3 text-sm outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="bg-green-700 px-4 text-white"
              >
                <Search size={18} />
              </button>
            </form>

            <nav className="flex flex-col">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            <div className="my-3 border-t border-gray-100" />

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/customer/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
              >
                <Heart size={18} />
                Wishlist
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCartOpen(true);
                }}
                className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
              >
                <ShoppingCart size={18} />
                Cart
              </button>

              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
              >
                <UserRound size={18} />
                Login
              </Link>

              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
              >
                <Truck size={18} />
                Deals
              </Link>
            </div>
          </div>
        )}
      </div>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
