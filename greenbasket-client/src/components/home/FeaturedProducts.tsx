
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Heart,
  ShoppingCart,
  Star,
} from "lucide-react";
import { productService, type Product } from "@/services/product.service";
import { wishlistService } from "@/services/wishlist.service";
import { useCart } from "@/components/cart/cart-context";

export default function FeaturedProducts() {
  const { addItem } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState<string[]>([]);
  const [cartLoading, setCartLoading] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;

    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await productService.getAllProducts({
          isFeatured: true,
          limit: 4,
          sort: "newest",
        });

        if (isMounted) {
          setProducts(result.products);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load featured products",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchFeaturedProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchWishlist = async () => {
      try {
        const response = await wishlistService.getWishlist();

        if (isMounted) {
          setWishlistIds(
            response.products.map((product) => product._id),
          );
        }
      } catch {
        if (isMounted) {
          setWishlistIds([]);
        }
      }
    };

    fetchWishlist();

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleWishlist = async (productId: string) => {
    if (wishlistLoading.includes(productId)) return;

    try {
      setWishlistLoading((current) => [...current, productId]);

      if (wishlistIds.includes(productId)) {
        const response =
          await wishlistService.removeFromWishlist(productId);

        setWishlistIds(
          response.products.map((product) => product._id),
        );

        toast.success("Removed from wishlist.");
      } else {
        const response =
          await wishlistService.addToWishlist(productId);

        setWishlistIds(
          response.products.map((product) => product._id),
        );

        toast.success("Added to wishlist!");
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update wishlist.",
      );
    } finally {
      setWishlistLoading((current) =>
        current.filter((id) => id !== productId),
      );
    }
  };

  const handleAddToCart = async (product: Product) => {
    if (cartLoading.includes(product._id)) return;

    if (!product.isAvailable || product.stock <= 0) {
      toast.error("This product is currently unavailable.");
      return;
    }

    try {
      setCartLoading((current) => [...current, product._id]);

      const image =
        product.images?.[0] ||
        "/images/products/product-placeholder.png";

      const oldPrice =
        product.discount > 0 && product.discount < 100
          ? Math.round(
              product.price / (1 - product.discount / 100),
            )
          : product.price;

      await addItem({
        id: product._id,
        name: product.name,
        category: product.categoryId?.name || "Grocery",
        image,
        price: product.price,
        oldPrice,
        unit: product.unit,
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
      setCartLoading((current) =>
        current.filter((id) => id !== product._id),
      );
    }
  };

  return (
    <section className="mx-auto max-w-[1650px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#16852B]">
            <Star size={17} />
            Featured Products
          </div>

          <h2 className="text-2xl font-extrabold text-[#202820] sm:text-3xl lg:text-4xl">
            Popular Products for You
          </h2>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Explore our handpicked fresh and quality grocery products.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#16852B] transition hover:gap-3"
        >
          View All Products <ArrowRight size={17} />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white"
            >
              <div className="h-44 bg-gray-100 sm:h-56" />
              <div className="space-y-3 p-4">
                <div className="h-3 w-1/3 rounded bg-gray-100" />
                <div className="h-4 w-3/4 rounded bg-gray-100" />
                <div className="h-4 w-1/2 rounded bg-gray-100" />
                <div className="h-9 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-10 text-center">
          <p className="font-semibold text-red-600">{error}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white px-5 py-12 text-center">
          <ShoppingCart className="mx-auto mb-3 text-gray-300" size={35} />
          <p className="font-semibold text-gray-600">
            No featured products available right now.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => {
            const discountedPrice =
              product.discount > 0
                ? product.price -
                  (product.price * product.discount) / 100
                : product.price;

            const image = product.images?.[0];
            const isWishlisted = wishlistIds.includes(product._id);
            const isWishlistLoading = wishlistLoading.includes(product._id);
            const isCartLoading = cartLoading.includes(product._id);
            const isUnavailable =
              !product.isAvailable || product.stock <= 0;

            return (
              <div
                key={product._id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[#F7FAF5] p-5 sm:h-56">
                  {product.discount > 0 && (
                    <span className="absolute left-3 top-3 z-10 rounded-full bg-[#16852B] px-2.5 py-1 text-[10px] font-bold text-white sm:text-xs">
                      {product.discount}% OFF
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product._id)}
                    disabled={isWishlistLoading}
                    aria-label={
                      isWishlisted
                        ? `Remove ${product.name} from wishlist`
                        : `Add ${product.name} to wishlist`
                    }
                    title={
                      isWishlisted
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    className={`absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-110 disabled:cursor-wait disabled:opacity-50 ${
                      isWishlisted
                        ? "text-[#16852B]"
                        : "text-gray-400 hover:text-[#16852B]"
                    }`}
                  >
                    {isWishlistLoading ? (
                      <span className="size-4 animate-spin rounded-full border-2 border-gray-300 border-t-[#16852B]" />
                    ) : (
                      <Heart
                        size={17}
                        className={isWishlisted ? "fill-current" : ""}
                      />
                    )}
                  </button>

                  <Link
                    href={`/products/${product._id}`}
                    className="relative h-full w-full"
                  >
                    {image ? (
                      <Image
                        src={image}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-contain transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-gray-400">
                        No image available
                      </div>
                    )}
                  </Link>
                </div>

                <div className="p-3 sm:p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#16852B] sm:text-xs">
                    {product.categoryId?.name || "Grocery"}
                  </p>

                  <Link href={`/products/${product._id}`}>
                    <h3 className="mt-1 truncate text-sm font-bold text-[#202820] transition hover:text-[#16852B] sm:text-base">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="mt-2 flex items-center gap-1">
                    <Star
                      size={14}
                      className="fill-amber-400 text-amber-400"
                    />
                    <span className="text-xs font-bold text-gray-700">
                      {product.unit}
                    </span>
                    <span className="text-xs text-gray-400">
                      ({product.stock} in stock)
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-base font-extrabold text-[#16852B] sm:text-lg">
                      ৳{discountedPrice.toFixed(2)}
                    </span>

                    {product.discount > 0 && (
                      <span className="text-xs text-gray-400 line-through">
                        ৳{product.price.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    disabled={isCartLoading || isUnavailable}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[#16852B] bg-white py-2.5 text-xs font-bold text-[#16852B] transition hover:bg-[#16852B] hover:text-white disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 sm:text-sm"
                  >
                    {isCartLoading ? (
                      <>
                        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Adding...
                      </>
                    ) : isUnavailable ? (
                      <>
                        <ShoppingCart size={16} />
                        Out of Stock
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={16} />
                        Add to Cart
                      </>
                    )}
                  </button>

                  <Link
                    href={`/products/${product._id}`}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#16852B] py-2.5 text-xs font-bold text-white transition hover:bg-[#116B22] sm:text-sm"
                  >
                    View Product
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
