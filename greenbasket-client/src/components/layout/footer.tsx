
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  Leaf,
  ShoppingBasket,
  Heart,
} from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "About Us", href: "/" },
  { name: "Contact Us", href: "/" },
  { name: "Our Stores", href: "/" },
];

const customerLinks = [
  { name: "My Account", href: "/customer/profile" },
  { name: "My Orders", href: "/customer/orders" },
  { name: "Shopping Cart", href: "/customer/cart" },
  { name: "Wishlist", href: "/customer/wishlist" },
  { name: "FAQs", href: "/" },
];

const policies = [
  { name: "Privacy Policy", href: "/" },
  { name: "Terms & Conditions", href: "/" },
  { name: "Refund Policy", href: "/" },
  { name: "Shipping Policy", href: "/" },
];

const socialLinks = [
  {
    icon: FaFacebookF,
    href: "https://facebook.com",
    label: "Facebook",
  },
  {
    icon: FaInstagram,
    href: "https://instagram.com",
    label: "Instagram",
  },
  {
    icon: FaXTwitter,
    href: "https://x.com",
    label: "X",
  },
  {
    icon: FaYoutube,
    href: "https://youtube.com",
    label: "YouTube",
  },
];

export default function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden bg-[#102C19] text-white">
      <div className="pointer-events-none absolute -right-32 -top-32 size-[420px] rounded-full bg-[#16852B]/15 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 size-[380px] rounded-full bg-[#77C65B]/10 blur-[100px]" />

      <div className="relative mx-auto max-w-[1650px] px-5 sm:px-8 lg:px-10">
        <div className="border-b border-white/10 py-14 lg:py-16">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            <div className="sm:col-span-2 lg:col-span-4">
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/images/logo/GreenBasket.png"
                  alt="GreenBasket"
                  width={190}
                  height={65}
                  className="h-auto w-[175px] object-contain"
                />
              </Link>

              <p className="mt-5 max-w-md text-sm leading-7 text-gray-300">
                Your trusted destination for fresh groceries and everyday
                essentials. Bringing farm-fresh quality, affordable prices,
                and convenient shopping straight to your doorstep.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-gray-300 transition-all duration-300 hover:-translate-y-1 hover:border-[#77C65B] hover:bg-[#16852B] hover:text-white hover:shadow-lg hover:shadow-green-900/30"
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
              </div>

              <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#77C65B]/20 bg-[#16852B]/15 px-4 py-2">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#80D66A] opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-[#80D66A]" />
                </span>
                <span className="text-xs font-medium text-[#B7E6A6]">
                  Freshness delivered to your door
                </span>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-extrabold tracking-wide text-white">
                Quick Links
              </h3>

              <div className="mt-6 flex flex-col gap-4">
                {quickLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="group flex items-center gap-2 text-sm text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-[#9BE17D]"
                  >
                    <ArrowRight
                      size={13}
                      className="text-[#77C65B] opacity-0 transition-all group-hover:opacity-100"
                    />
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-extrabold tracking-wide text-white">
                Customer Care
              </h3>

              <div className="mt-6 flex flex-col gap-4">
                {customerLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="group flex items-center gap-2 text-sm text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-[#9BE17D]"
                  >
                    <ArrowRight
                      size={13}
                      className="text-[#77C65B] opacity-0 transition-all group-hover:opacity-100"
                    />
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <h3 className="text-sm font-extrabold tracking-wide text-white">
                Get In Touch
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                Have questions or need assistance? We are always happy to help.
              </p>

              <div className="mt-6 flex flex-col gap-5">
                <div className="group flex items-start gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#77C65B]/20 bg-[#16852B]/15 text-[#91DB75] transition-colors group-hover:bg-[#16852B]">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Our Location
                    </p>
                    <p className="mt-1 text-sm leading-6 text-gray-300">
                      Bangladesh
                      <br />
                      Serving customers across the country
                    </p>
                  </div>
                </div>

                <div className="group flex items-center gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#77C65B]/20 bg-[#16852B]/15 text-[#91DB75] transition-colors group-hover:bg-[#16852B]">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Call Us
                    </p>
                    <a
                      href="tel:+8801700000000"
                      className="mt-1 block text-sm text-gray-300 transition hover:text-[#9BE17D]"
                    >
                      +880 1700-000000
                    </a>
                  </div>
                </div>

                <div className="group flex items-center gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#77C65B]/20 bg-[#16852B]/15 text-[#91DB75] transition-colors group-hover:bg-[#16852B]">
                    <Mail size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Email Us
                    </p>
                    <a
                      href="mailto:support@greenbasket.com"
                      className="mt-1 block break-all text-sm text-gray-300 transition hover:text-[#9BE17D]"
                    >
                      support@greenbasket.com
                    </a>
                  </div>
                </div>

                <div className="group flex items-center gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#77C65B]/20 bg-[#16852B]/15 text-[#91DB75] transition-colors group-hover:bg-[#16852B]">
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Support Hours
                    </p>
                    <p className="mt-1 text-sm text-gray-300">
                      Available 24/7
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 border-b border-white/10 py-8 md:grid-cols-2 md:items-center">
          <div>
            <h3 className="text-sm font-bold text-white">
              Information & Policies
            </h3>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
              {policies.map((policy) => (
                <Link
                  key={policy.name}
                  href={policy.href}
                  className="text-xs text-gray-400 transition-colors hover:text-[#9BE17D]"
                >
                  {policy.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="md:justify-self-end">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Secure Payment Methods
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {["COD", "VISA", "SSL"].map((method) => (
                <span
                  key={method}
                  className="flex h-9 min-w-[58px] items-center justify-center rounded-lg border border-white/10 bg-white px-3 text-[10px] font-extrabold tracking-wider text-[#183D22] shadow-sm"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 py-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs leading-6 text-gray-500">
            © 2026 <span className="font-semibold text-gray-300">GreenBasket</span>.
            All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>Made with</span>
            <Heart size={13} className="fill-[#79D35B] text-[#79D35B]" />
            <span>for a fresher lifestyle</span>
            <Leaf size={15} className="ml-1 text-[#79D35B]" />
          </div>

          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 rounded-full bg-[#16852B] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-green-950/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#209B37] hover:shadow-green-900/40"
          >
            <ShoppingBasket size={15} />
            Start Shopping
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </footer>
  );
}
