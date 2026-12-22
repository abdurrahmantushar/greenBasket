import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  Leaf,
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
    <footer className="mt-10 bg-[#102C19] text-white">
      <div className="mx-auto max-w-[1650px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 py-14 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo/GreenBasket.png"
                alt="GreenBasket"
                width={190}
                height={65}
                className="h-auto w-[170px] object-contain"
              />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-gray-300">
              Your trusted destination for fresh groceries and daily essentials.
              We bring quality products straight to your doorstep with care and
              convenience.
            </p>

            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-gray-300 transition hover:border-[#77C65B] hover:bg-[#16852B] hover:text-white"
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-base font-extrabold text-white">Quick Links</h3>

            <div className="mt-6 flex flex-col gap-3.5">
              {quickLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="group flex items-center gap-2 text-sm text-gray-300 transition hover:translate-x-1 hover:text-[#8DDB70]"
                >
                  <ArrowRight
                    size={14}
                    className="text-[#70C653] opacity-0 transition group-hover:opacity-100"
                  />
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base font-extrabold text-white">Customer Care</h3>

            <div className="mt-6 flex flex-col gap-3.5">
              {customerLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="group flex items-center gap-2 text-sm text-gray-300 transition hover:translate-x-1 hover:text-[#8DDB70]"
                >
                  <ArrowRight
                    size={14}
                    className="text-[#70C653] opacity-0 transition group-hover:opacity-100"
                  />
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base font-extrabold text-white">Get In Touch</h3>

            <div className="mt-6 flex flex-col gap-5">
              <div className="flex items-start gap-3">
                <MapPin size={19} className="mt-0.5 shrink-0 text-[#80D66A]" />
                <p className="text-sm leading-6 text-gray-300">
                  Bangladesh
                  <br />
                  Serving customers across the country
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-[#80D66A]" />
                <a
                  href="tel:+8801700000000"
                  className="text-sm text-gray-300 transition hover:text-[#8DDB70]"
                >
                  +880 1700-000000
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-[#80D66A]" />
                <a
                  href="mailto:support@greenbasket.com"
                  className="break-all text-sm text-gray-300 transition hover:text-[#8DDB70]"
                >
                  support@greenbasket.com
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Clock size={18} className="shrink-0 text-[#80D66A]" />
                <p className="text-sm text-gray-300">Support available 24/7</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 border-b border-white/10 py-7 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Information & Policies</h3>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {policies.map((policy) => (
                <Link
                  key={policy.name}
                  href={policy.href}
                  className="text-xs text-gray-400 transition hover:text-[#8DDB70]"
                >
                  {policy.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">We accept</span>
            <div className="flex items-center gap-2">
              {["COD", "VISA", "SSL"].map((method) => (
                <span
                  key={method}
                  className="rounded-md border border-white/15 bg-white px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-[#183D22]"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-400">
            © 2026 GreenBasket. All rights reserved.
          </p>

          <p className="flex items-center gap-1.5 text-xs text-gray-400">
            Made with
            <Leaf size={14} className="fill-[#79D35B] text-[#79D35B]" />
            for a fresher lifestyle.
          </p>
        </div>
      </div>
    </footer>
  );
}
