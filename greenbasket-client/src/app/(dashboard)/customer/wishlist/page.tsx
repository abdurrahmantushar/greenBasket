
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingCart,
  ArrowRight,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  Loader2,
  PackageX,
} from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/services/product.service";
import { wishlistService } from "@/services/wishlist.service";
import { useCart } from "@/components/cart/cart-context";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function WishlistPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const isCustomer = session?.user?.role === "customer";

  const { addItem } = useCart();

  useEffect(() => {
    if (isPending) return;

    if (!session || session.user.role !== "customer") {
      router.replace("/");
    }
  }, [session, isPending, router]);

  const fetchWishlist = useCallback(async () => {
    try {
      setLoading(true);

      const response = await wishlistService.getWishlist();

      setProducts(response.products);
    } catch (error) {
      console.error("Failed to load wishlist:", error);
      toast.error("Failed to load your wishlist.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !isCustomer) return;

    fetchWishlist();
  }, [fetchWishlist, isPending, isCustomer]);

  const removeProduct = async (id: string) => {
    try {
      setRemovingId(id);

      const response = await wishlistService.removeFromWishlist(id);

      setProducts(response.products);

      toast.success("Product removed from wishlist.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove product.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  const handleAddToCart = async (product: Product) => {
    try {
      setAddingId(product._id);

      await addItem({
        id: product._id,
        name: product.name,
        category: product.categoryId?.name || "Grocery",
        image:
          product.images?.[0] ||
          "/images/products/product-placeholder.png",
        price: product.price,
        oldPrice:
          product.discount > 0 && product.discount < 100
            ? Math.round(
                product.price / (1 - product.discount / 100),
              )
            : product.price,
        unit: product.unit || "1 unit",
        stock: product.stock,
      });

      toast.success(`${product.name} added to cart!`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to add product to cart.",
      );
    } finally {
      setAddingId(null);
    }
  };

  const getDiscount = (product: Product) => {
    return Math.round(product.discount || 0);
  };

  if (isPending || !session || !isCustomer) {
    return null;
  }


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
                <Heart
                  className="fill-[#16852B] text-[#16852B]"
                  size={25}
                />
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
              <p className="text-xs font-medium text-gray-500">
                Products
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#16852B]">
                {products.length}
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader2
              size={38}
              className="animate-spin text-[#16852B]"
            />
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {products.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
              >
                {products.map((product) => {
                  const discount = getDiscount(product);
                  const oldPrice =
                    discount > 0 && discount < 100
                      ? Math.round(
                          product.price / (1 - discount / 100),
                        )
                      : product.price;

                  return (
                    <motion.div
                      layout
                      key={product._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.25 }}
                      className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <div className="relative flex h-56 items-center justify-center bg-[#f5faf3] p-6">
                        {discount > 0 && (
                          <span className="absolute left-4 top-4 rounded-full bg-[#e6f5e8] px-3 py-1 text-xs font-bold text-[#16852B]">
                            {discount}% OFF
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => removeProduct(product._id)}
                          disabled={removingId === product._id}
                          aria-label="Remove from wishlist"
                          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-500 shadow-sm transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {removingId === product._id ? (
                            <Loader2 size={19} className="animate-spin" />
                          ) : (
                            <Heart size={19} className="fill-current" />
                          )}
                        </button>

                        <Link
                          href={`/products/${product._id}`}
                          className="relative h-40 w-full transition duration-300 group-hover:scale-105"
                        >
                          <Image
                            src={
                              product.images?.[0] ||
                              "/images/products/product-placeholder.png"
                            }
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                            className="object-contain"
                          />
                        </Link>

                        {product.stock <= 0 && (
                          <span className="absolute bottom-4 rounded-full bg-gray-800 px-4 py-1.5 text-xs font-semibold text-white">
                            Out of Stock
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#16852B]">
                          {product.categoryId?.name || "Grocery"}
                        </p>

                        <Link href={`/products/${product._id}`}>
                          <h2 className="line-clamp-1 text-lg font-bold text-[#183B20] transition hover:text-[#16852B]">
                            {product.name}
                          </h2>
                        </Link>

                        <p className="mt-1 text-xs text-gray-400">
                          {product.storeId?.name || "GreenBasket"}
                        </p>

                        <div className="mt-4 flex items-center gap-2">
                          <span className="text-xl font-extrabold text-[#16852B]">
                            ৳{product.price.toLocaleString()}
                          </span>

                          {discount > 0 && (
                            <span className="text-sm text-gray-400 line-through">
                              ৳{oldPrice.toLocaleString()}
                            </span>
                          )}

                          <span className="text-xs text-gray-400">
                            / {product.unit}
                          </span>
                        </div>

                        <div className="mt-2 text-xs text-gray-500">
                          {product.stock > 0
                            ? `${product.stock} available`
                            : "Currently unavailable"}
                        </div>

                        <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
                          <button
                            type="button"
                            disabled={
                              product.stock <= 0 ||
                              !product.isAvailable ||
                              addingId === product._id
                            }
                            onClick={() => handleAddToCart(product)}
                            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#16852B] px-3 text-sm font-bold text-white transition hover:bg-[#116d22] disabled:cursor-not-allowed disabled:bg-gray-300"
                          >
                            {addingId === product._id ? (
                              <Loader2
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <ShoppingCart size={17} />
                            )}

                            {addingId === product._id
                              ? "Adding..."
                              : "Add to Cart"}
                          </button>

                          <button
                            type="button"
                            onClick={() => removeProduct(product._id)}
                            disabled={removingId === product._id}
                            aria-label="Remove product"
                            className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {removingId === product._id ? (
                              <Loader2 size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-dashed border-green-200 bg-white px-5 py-12 text-center"
              >
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#edf8ed]">
                  <PackageX
                    size={42}
                    className="text-[#16852B]"
                  />
                </div>

                <h2 className="mt-6 text-2xl font-extrabold text-[#183B20]">
                  Your Wishlist Is Empty
                </h2>

                <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
                  You haven't saved any products yet. Explore our
                  shop and add your favorite groceries to your wishlist.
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
        )}
      </div>
    </div>
  );
}
