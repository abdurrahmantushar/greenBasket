
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    Heart,
    Loader2,
    ShoppingCart,
    Tag,
} from "lucide-react";
import { toast } from "sonner";

import { productService, type Product } from "@/services/product.service";
import { wishlistService } from "@/services/wishlist.service";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/components/cart/cart-context";

export default function DealsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [wishlistIds, setWishlistIds] = useState<string[]>([]);
    const [wishlistLoading, setWishlistLoading] = useState<string[]>([]);
    const [cartLoading, setCartLoading] = useState<string[]>([]);

    const { addItem } = useCart();
    const { data: session, isPending } = useSession();

    const user = session?.user;

    const fetchDeals = useCallback(async () => {
        try {
            setLoading(true);

            const result = await productService.getAllProducts({
                discountOnly: true,
                page: 1,
                limit: 50,
                sort: "newest",
            });

            setProducts(
                result.products.filter(
                    (product) => product.isAvailable && product.discount > 0,
                ),
            );
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Failed to load deals",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchWishlist = useCallback(async () => {
        if (isPending) return;

        if (!user) {
            setWishlistIds([]);
            return;
        }

        try {
            const result = await wishlistService.getWishlist();

            setWishlistIds(result.products.map((product) => product._id));
        } catch {
            setWishlistIds([]);
        }
    }, [user, isPending]);

    useEffect(() => {
        fetchDeals();
    }, [fetchDeals]);

    useEffect(() => {
        fetchWishlist();
    }, [fetchWishlist]);

    const handleAddToCart = async (product: Product) => {
        if (!user) {
            toast.error("Please login to add products to your cart.");
            return;
        }

        if (user && (user as typeof user & { role?: string }).role !== "customer") {
            toast.error("Only customers can add products to cart.");
            return;
        }

        try {
            setCartLoading((previous) => [...previous, product._id]);

            const discountedPrice =
                product.price * (1 - product.discount / 100);

            await addItem({
                id: product._id,
                name: product.name,
                category: product.categoryId?.name || "Grocery",
                image: product.images?.[0] || "/images/product-placeholder.png",
                price: discountedPrice,
                oldPrice: product.price,
                unit: product.unit,
                stock: product.stock,
            });

            toast.success(`${product.name} added to cart`);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Failed to add product",
            );
        } finally {
            setCartLoading((previous) =>
                previous.filter((id) => id !== product._id),
            );
        }
    };

    const handleWishlist = async (product: Product) => {
        if (!user) {
            toast.error("Please login to use wishlist.");
            return;
        }

        if ((user as typeof user & { role?: string }).role !== "customer") {
            toast.error("Only customers can use wishlist.");
            return;
        }

        try {
            setWishlistLoading((previous) => [...previous, product._id]);

            if (wishlistIds.includes(product._id)) {
                const result = await wishlistService.removeFromWishlist(product._id);
                setWishlistIds(result.products.map((item) => item._id));
                toast.success("Removed from wishlist");
            } else {
                const result = await wishlistService.addToWishlist(product._id);
                setWishlistIds(result.products.map((item) => item._id));
                toast.success("Added to wishlist");
            }
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Wishlist update failed",
            );
        } finally {
            setWishlistLoading((previous) =>
                previous.filter((id) => id !== product._id),
            );
        }
    };

    return (
        <main className="min-h-screen bg-[#F7FAF5]">
            <section className="bg-gradient-to-r from-[#0D6428] via-[#16852B] to-[#2E9C42] px-4 py-14 text-white sm:px-6 lg:py-20">
                <div className="mx-auto max-w-[1450px]">
                    <div className="flex items-center gap-2 text-sm text-white/75">
                        <Link href="/" className="transition hover:text-white">
                            Home
                        </Link>
                        <span>/</span>
                        <span className="text-white">Deals</span>
                    </div>

                    <div className="mt-8 max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                            <Tag size={16} />
                            Special Offers
                        </span>

                        <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                            Fresh Deals,
                            <br />
                            Better Savings!
                        </h1>

                        <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
                            Discover amazing discounts on your favorite grocery essentials.
                            Fresh products, great prices, and more savings every day.
                        </p>

                        <a
                            href="#deals"
                            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-[#16852B] shadow-lg transition hover:-translate-y-1 hover:bg-green-50"
                        >
                            Explore Deals
                            <ArrowRight size={18} />
                        </a>
                    </div>
                </div>
            </section>

            <section
                id="deals"
                className="mx-auto max-w-[1450px] px-4 py-12 sm:px-6 lg:py-16"
            >
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <span className="text-sm font-bold uppercase tracking-wider text-[#16852B]">
                            Save More Today
                        </span>
                        <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                            Exclusive Deals
                        </h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Products currently available at discounted prices.
                        </p>
                    </div>

                    {!loading && (
                        <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-[#16852B]">
                            {products.length} Deals Available
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="flex min-h-[300px] items-center justify-center">
                        <Loader2 className="animate-spin text-[#16852B]" size={36} />
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-5 text-center">
                        <Tag size={42} className="text-gray-300" />
                        <h3 className="mt-4 text-xl font-bold text-gray-800">
                            No Deals Available
                        </h3>
                        <p className="mt-2 max-w-md text-sm text-gray-500">
                            There are no discounted products available right now. Please
                            check back later.
                        </p>
                        <Link
                            href="/shop"
                            className="mt-6 rounded-xl bg-[#16852B] px-6 py-3 font-semibold text-white transition hover:bg-[#0D6428]"
                        >
                            Explore Shop
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {products.map((product) => {
                            const discountedPrice =
                                product.price * (1 - product.discount / 100);

                            const isWishlisted = wishlistIds.includes(product._id);
                            const isWishlistBusy = wishlistLoading.includes(product._id);
                            const isCartBusy = cartLoading.includes(product._id);

                            return (
                                <article
                                    key={product._id}
                                    className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >
                                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
                                        {product.images?.[0] ? (
                                            <Image
                                                src={product.images[0]}
                                                alt={product.name}
                                                fill
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                                className="object-contain p-5 transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-gray-300">
                                                <Tag size={48} />
                                            </div>
                                        )}

                                        <span className="absolute left-3 top-3 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-extrabold text-white shadow">
                                            {product.discount}% OFF
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => handleWishlist(product)}
                                            disabled={isWishlistBusy}
                                            aria-label="Toggle wishlist"
                                            className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow transition hover:scale-110 disabled:opacity-50 ${isWishlisted
                                                    ? "text-red-500"
                                                    : "text-gray-500 hover:text-red-500"
                                                }`}
                                        >
                                            {isWishlistBusy ? (
                                                <Loader2 size={19} className="animate-spin" />
                                            ) : (
                                                <Heart
                                                    size={19}
                                                    fill={isWishlisted ? "currentColor" : "none"}
                                                />
                                            )}
                                        </button>

                                        {product.stock <= 0 && (
                                            <span className="absolute bottom-3 left-3 rounded-lg bg-gray-900/80 px-3 py-1.5 text-xs font-semibold text-white">
                                                Out of Stock
                                            </span>
                                        )}
                                    </div>

                                    <div className="p-4">
                                        <p className="text-xs font-medium text-[#16852B]">
                                            {product.categoryId?.name || "Grocery"}
                                        </p>

                                        <Link href={`/shop/${product._id}`}>
                                            <h3 className="mt-2 line-clamp-1 text-base font-bold text-gray-800 transition hover:text-[#16852B]">
                                                {product.name}
                                            </h3>
                                        </Link>

                                        <p className="mt-1 text-xs text-gray-400">
                                            {product.storeId?.name || "GreenBasket Store"}
                                            {" · "}
                                            {product.unit}
                                        </p>

                                        <div className="mt-4 flex items-center gap-2">
                                            <span className="text-xl font-extrabold text-[#16852B]">
                                                ৳{discountedPrice.toFixed(2)}
                                            </span>
                                            <span className="text-sm text-gray-400 line-through">
                                                ৳{product.price.toFixed(2)}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-xs font-semibold text-red-500">
                                            You save ৳
                                            {(product.price - discountedPrice).toFixed(2)}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => handleAddToCart(product)}
                                            disabled={product.stock <= 0 || isCartBusy}
                                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#16852B] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0D6428] disabled:cursor-not-allowed disabled:bg-gray-300"
                                        >
                                            {isCartBusy ? (
                                                <Loader2 size={18} className="animate-spin" />
                                            ) : (
                                                <ShoppingCart size={18} />
                                            )}
                                            {product.stock <= 0
                                                ? "Out of Stock"
                                                : isCartBusy
                                                    ? "Adding..."
                                                    : "Add to Cart"}
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}
