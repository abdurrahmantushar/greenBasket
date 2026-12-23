
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Tag, Truck } from "lucide-react";
import {
  productService,
  type Product,
} from "@/services/product.service";

export default function SpecialOffers() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDiscountedProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await productService.getAllProducts({
          limit: 50,
          sort: "newest",
        });

        setProducts(
          result.products
            .filter(
              (product) =>
                product.discount > 0 && product.isAvailable,
            )
            .slice(0, 2),
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load special offers.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDiscountedProducts();
  }, []);

  return (
    <section className="mx-auto max-w-[1650px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#16852B]">
            <Tag size={17} />
            Special Offers
          </div>

          <h2 className="text-2xl font-extrabold text-[#202820] sm:text-3xl lg:text-4xl">
            Deals You Don&apos;t Want to Miss
          </h2>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Grab exclusive deals and save more on your daily groceries.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#16852B] transition hover:gap-3"
        >
          Explore All Offers <ArrowRight size={17} />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-[270px] animate-pulse rounded-2xl bg-gray-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-12 text-center">
          <p className="font-semibold text-red-600">{error}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const discountedPrice =
              product.price -
              (product.price * product.discount) / 100;

            return (
              <div
                key={product._id}
                className="group relative flex min-h-[270px] overflow-hidden rounded-2xl bg-[#EAF7E9] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-7"
              >
                <div className="relative z-10 flex max-w-[62%] flex-col items-start">
                  <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#16852B] sm:text-xs">
                    {product.discount}% OFF
                  </span>

                  <p className="mt-5 text-[10px] font-bold tracking-[2px] text-gray-500 sm:text-xs">
                    SPECIAL OFFER
                  </p>

                  <h3 className="mt-2 line-clamp-2 text-xl font-extrabold leading-tight text-[#202820] sm:text-2xl">
                    {product.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {product.storeId?.name}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-lg font-extrabold text-[#16852B]">
                      ৳{discountedPrice.toFixed(2)}
                    </span>

                    <span className="text-sm text-gray-400 line-through">
                      ৳{product.price.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-gray-500">
                    Per {product.unit}
                  </p>

                  <Link
                    href={`/products/${product._id}`}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#16852B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#116B22] sm:text-sm"
                  >
                    Shop Now <ArrowRight size={15} />
                  </Link>
                </div>

                <div className="absolute -bottom-2 -right-3 h-[75%] w-[48%] transition duration-500 group-hover:scale-105 sm:w-[52%]">
                  {product.images?.[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 45vw, 250px"
                      className="object-contain object-bottom"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div className="group relative min-h-[270px] overflow-hidden rounded-2xl bg-[#E8F3FF] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-7">
            <div className="relative z-10 max-w-[65%]">
              <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#16852B] sm:text-xs">
                New Customers
              </span>

              <p className="mt-5 text-[10px] font-bold tracking-[2px] text-gray-500 sm:text-xs">
                SPECIAL BENEFIT
              </p>

              <h3 className="mt-2 text-xl font-extrabold leading-tight text-[#202820] sm:text-2xl">
                Free Delivery
              </h3>

              <p className="mt-2 text-base font-extrabold text-[#16852B] sm:text-lg">
                On Your First Order
              </p>

              <p className="mt-2 text-xs leading-relaxed text-gray-600 sm:text-sm">
                Enjoy fresh groceries delivered to your doorstep.
              </p>

              <Link
                href="/shop"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#16852B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#116B22] sm:text-sm"
              >
                Shop Now <ArrowRight size={15} />
              </Link>
            </div>

            <div className="absolute -bottom-2 -right-3 flex h-[75%] w-[42%] items-center justify-center transition duration-500 group-hover:scale-105">
              <Truck
                size={110}
                strokeWidth={1.3}
                className="text-[#16852B]/70"
              />
            </div>
          </div>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="mt-5 text-center text-sm text-gray-500">
          No discounted products available right now. Enjoy our first-order
          free delivery offer!
        </p>
      )}
    </section>
  );
}
