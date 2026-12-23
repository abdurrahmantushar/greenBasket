
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { wishlistService } from "@/services/wishlist.service";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Leaf,
  RotateCcw,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/axios";
import { useCart } from "@/components/cart/cart-context";
import { toast } from "sonner";
type Category = {
  _id: string;
  name: string;
};

type Product = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: Category | string;
  price: number;
  discount: number;
  images: string[];
  stock: number;
  unit: string;
  isAvailable: boolean;
  isFeatured: boolean;
};

type ProductResponse = {
  success: boolean;
  data: Product;
};

type ProductsResponse = {
  success: boolean;
  data: {
    products: Product[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
};

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const { addItem } = useCart();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const router = useRouter();
  const { data: session, isPending: sessionLoading } = useSession();
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    if (sessionLoading) return;

if (!session) {
  router.replace(
    `/login?callbackUrl=${encodeURIComponent(`/products/${params.id}`)}`,
  );
  return;
}

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<ProductResponse>(
          `/products/${params.id}`,
        );

        const productData = response.data.data;

        setProduct(productData);
        setQuantity(1);
        setActiveImage(0);

        const categoryId =
          typeof productData.categoryId === "object"
            ? productData.categoryId._id
            : productData.categoryId;

        const [relatedResult, wishlistResult] = await Promise.allSettled([
          api.get<ProductsResponse>("/products", {
            params: {
              categoryId,
              limit: 5,
            },
          }),
          wishlistService.getWishlist(),
        ]);

        if (relatedResult.status === "fulfilled") {
          setRelatedProducts(
            relatedResult.value.data.data.products
              .filter((item) => item._id !== productData._id)
              .slice(0, 4),
          );
        }

        if (wishlistResult.status === "fulfilled") {
          setIsWishlisted(
            wishlistResult.value.products.some(
              (item) => item._id === productData._id,
            ),
          );
        } else {
          setIsWishlisted(false);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Product not found",
        );
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchProduct();
    }
  }, [params.id, session, sessionLoading, router]);

  const categoryName =
    product && typeof product.categoryId === "object"
      ? product.categoryId.name
      : "Grocery";

  const currentImage = product?.images?.[activeImage];

  const discountedPrice = product
    ? product.price * (1 - product.discount / 100)
    : 0;

  const oldPrice = product?.price || 0;

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) {
      toast.error("This product is out of stock");
      return;
    }

    try {
      setIsAddingToCart(true);

      await addItem(
        {
          id: product._id,
          name: product.name,
          category: categoryName,
          image: product.images?.[0] || "",
          price: discountedPrice,
          oldPrice: product.price,
          unit: product.unit,
          stock: product.stock,
        },
        quantity,
      );

      toast.success(`${product.name} added to cart`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add product to cart",
      );
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!product || wishlistLoading) return;

    try {
      setWishlistLoading(true);

      const wishlist = isWishlisted
        ? await wishlistService.removeFromWishlist(product._id)
        : await wishlistService.addToWishlist(product._id);

      setIsWishlisted(
        wishlist.products.some((item) => item._id === product._id),
      );

      toast.success(
        isWishlisted
          ? "Removed from wishlist"
          : "Added to wishlist",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Wishlist update failed",
      );
    } finally {
      setWishlistLoading(false);
    }
  };
if (sessionLoading || (!session && !error)) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7FAF5]">
      <div className="text-center">
        <Loader2
          className="mx-auto animate-spin text-[#16852B]"
          size={42}
        />
        <p className="mt-4 text-sm font-semibold text-gray-500">
          Checking your account...
        </p>
      </div>
    </main>
  );
}

  if (!product) {
    return (
      <main className="min-h-screen bg-[#F7FAF5]">
        <div className="mx-auto max-w-[1450px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm">
            <h1 className="text-2xl font-extrabold text-[#202820]">
              Product not found
            </h1>
            <p className="mt-3 text-sm text-gray-500">
              {error || "The product you are looking for is not available."}
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#16852B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#116B22]"
            >
              <ArrowLeft size={16} />
              Back to Shop
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7FAF5]">
      <div className="mx-auto max-w-[1450px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-gray-400">
          <Link href="/" className="transition hover:text-[#16852B]">
            Home
          </Link>
          <ChevronRight size={15} />
          <Link href="/shop" className="transition hover:text-[#16852B]">
            Shop
          </Link>
          <ChevronRight size={15} />
          <span className="text-gray-600">{product.name}</span>
        </div>

        <section className="grid gap-10 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:gap-14 lg:p-10">
          <div>
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-[#F7FAF5]">
              {product.discount > 0 && (
                <span className="absolute left-5 top-5 z-10 rounded-lg bg-[#E62E20] px-3 py-1.5 text-xs font-bold text-white">
                  {product.discount}% OFF
                </span>
              )}

              {currentImage ? (
                <Image
                  src={currentImage}
                  alt={product.name}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-8 sm:p-12"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-gray-300">
                  <Leaf size={60} />
                  <span className="text-sm">No image available</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleWishlistToggle}
                disabled={wishlistLoading}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                aria-pressed={isWishlisted}
                className="absolute right-5 top-5 z-10 flex size-12 items-center justify-center rounded-full bg-white shadow-lg transition duration-300 hover:scale-110 disabled:cursor-wait disabled:opacity-60"
              >
                {wishlistLoading ? (
                  <Loader2 size={20} className="animate-spin text-[#16852B]" />
                ) : (
                  <Heart
                    size={21}
                    className={
                      isWishlisted
                        ? "fill-red-500 text-red-500"
                        : "text-gray-500 transition-colors hover:text-red-500"
                    }
                  />
                )}
              </button>
            </div>

            {product.images?.length > 0 && (
              <div className="mt-5 grid grid-cols-4 gap-3">
                {product.images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-[#F7FAF5] p-2 ${activeImage === index
                      ? "border-[#16852B]"
                      : "border-transparent"
                      }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      fill
                      unoptimized
                      sizes="100px"
                      className="object-contain p-2"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Leaf size={16} className="text-[#16852B]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#16852B]">
                {categoryName}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#202820] sm:text-4xl lg:text-5xl">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span
                className={`text-sm font-semibold ${product.stock > 0
                  ? "text-[#16852B]"
                  : "text-red-500"
                  }`}
              >
                {product.stock > 0
                  ? `In Stock (${product.stock})`
                  : "Out of Stock"}
              </span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-b border-gray-100 pb-7">
              <span className="text-3xl font-extrabold text-[#16852B]">
                ৳{discountedPrice.toFixed(2)}
              </span>

              {product.discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    ৳{oldPrice.toFixed(2)}
                  </span>
                  <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-[#E62E20]">
                    Save ৳{(oldPrice - discountedPrice).toFixed(2)}
                  </span>
                </>
              )}

              <span className="text-sm text-gray-400">
                / {product.unit}
              </span>
            </div>

            <p className="mt-7 text-sm leading-8 text-gray-500">
              {product.description}
            </p>

            <div className="mt-6 space-y-3">
              {[
                "Fresh and Quality Product",
                "Carefully Selected",
                "Quality Checked",
                "Available for Online Ordering",
              ].map((highlight) => (
                <div key={highlight} className="flex items-center gap-3">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EAF6E8] text-[#16852B]">
                    <Check size={13} />
                  </span>
                  <span className="text-sm font-medium text-gray-600">
                    {highlight}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex h-12 items-center rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-11 items-center justify-center text-gray-500 transition hover:text-[#16852B]"
                >
                  <Minus size={17} />
                </button>

                <span className="min-w-9 text-center text-sm font-bold text-gray-800">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) =>
                      Math.min(product.stock, prev + 1),
                    )
                  }
                  aria-label="Increase quantity"
                  disabled={quantity >= product.stock}
                  className="flex h-full w-11 items-center justify-center text-gray-500 transition hover:text-[#16852B] disabled:opacity-40"
                >
                  <Plus size={17} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAddingToCart || product.stock <= 0}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 text-sm font-bold text-white transition hover:bg-[#0F5F24] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart size={18} />
                {isAddingToCart
                  ? "Adding..."
                  : product.stock <= 0
                    ? "Out of Stock"
                    : "Add to Cart"}
              </button>

              <button
                type="button"
                disabled
                title="Checkout integration pending"
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#16852B]/40 px-5 text-sm font-bold text-[#16852B]/60"
              >
                Buy Now
                <ArrowRight size={17} />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-gray-100 pt-7">
              <div className="text-center">
                <Truck size={22} className="mx-auto text-[#16852B]" />
                <p className="mt-2 text-[11px] font-bold text-gray-700 sm:text-xs">
                  Fast Delivery
                </p>
              </div>

              <div className="text-center">
                <ShieldCheck size={22} className="mx-auto text-[#16852B]" />
                <p className="mt-2 text-[11px] font-bold text-gray-700 sm:text-xs">
                  Secure Payment
                </p>
              </div>

              <div className="text-center">
                <RotateCcw size={22} className="mx-auto text-[#16852B]" />
                <p className="mt-2 text-[11px] font-bold text-gray-700 sm:text-xs">
                  Easy Returns
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
          <div className="border-b border-gray-100 pb-4">
            <h2 className="text-lg font-extrabold text-[#202820]">
              About This Product
            </h2>
          </div>

          <div className="py-6">
            <p className="max-w-4xl text-sm leading-8 text-gray-500">
              {product.description}
            </p>
          </div>

          <div className="max-w-2xl space-y-4 border-t border-gray-100 pt-6">
            {[
              ["Product Name", product.name],
              ["Category", categoryName],
              ["Unit", product.unit],
              ["Availability", product.stock > 0 ? "In Stock" : "Out of Stock"],
              ["Discount", `${product.discount}%`],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-gray-100 pb-3 text-sm"
              >
                <span className="font-semibold text-gray-600">{label}</span>
                <span className="text-right text-gray-500">{value}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 pb-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#16852B]">
                You May Also Like
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#202820] sm:text-3xl">
                Related Products
              </h2>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#16852B] transition hover:gap-3"
            >
              View All <ArrowRight size={17} />
            </Link>
          </div>

          {relatedProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => {
                const itemCategory =
                  typeof item.categoryId === "object"
                    ? item.categoryId.name
                    : "Grocery";

                const itemPrice =
                  item.price * (1 - item.discount / 100);

                return (
                  <article
                    key={item._id}
                    className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <Link
                      href={`/products/${item._id}`}
                      className="relative block aspect-square overflow-hidden bg-[#F7FAF5]"
                    >
                      {item.images?.[0] ? (
                        <Image
                          src={item.images[0]}
                          alt={item.name}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, 25vw"
                          className="object-contain p-5 transition duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-300">
                          <Leaf size={42} />
                        </div>
                      )}
                    </Link>

                    <div className="p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#16852B]">
                        {itemCategory}
                      </p>

                      <Link href={`/products/${item._id}`}>
                        <h3 className="mt-2 line-clamp-2 text-sm font-bold text-gray-800 transition hover:text-[#16852B]">
                          {item.name}
                        </h3>
                      </Link>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-[#16852B]">
                          ৳{itemPrice.toFixed(2)}
                        </span>

                        {item.discount > 0 && (
                          <span className="text-xs text-gray-400 line-through">
                            ৳{item.price}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/products/${item._id}`}
                        className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-[#EAF6E8] text-xs font-bold text-[#16852B] transition hover:bg-[#16852B] hover:text-white"
                      >
                        View Details <ArrowRight size={14} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl bg-white p-8 text-center text-sm text-gray-500">
              No related products found.
            </p>
          )}
        </section>

        <div className="pb-8">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-[#16852B]"
          >
            <ArrowLeft size={17} />
            Back to Shop
          </Link>
        </div>
      </div>
    </main>
  );
}
