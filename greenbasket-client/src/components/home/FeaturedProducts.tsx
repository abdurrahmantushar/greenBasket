import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, ShoppingCart, Star } from "lucide-react";

const products = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "Fresh Fruits",
    image: "/images/products/apples.png",
    price: 180,
    oldPrice: 220,
    rating: 4.8,
    unit: "1 kg",
    discount: "18% OFF",
  },
  {
    id: 2,
    name: "Organic Fresh Milk",
    category: "Dairy & Eggs",
    image: "/images/products/fresh-milk.png",
    price: 90,
    oldPrice: 110,
    rating: 4.9,
    unit: "1 liter",
    discount: "18% OFF",
  },
  {
    id: 3,
    name: "Fresh Green Broccoli",
    category: "Vegetables",
    image: "/images/products/broccoli.png",
    price: 120,
    oldPrice: 150,
    rating: 4.7,
    unit: "500 gm",
    discount: "20% OFF",
  },
  {
    id: 4,
    name: "Fresh Orange Juice",
    category: "Beverages",
    image: "/images/products/orange-juice.png",
    price: 160,
    oldPrice: 190,
    rating: 4.8,
    unit: "1 liter",
    discount: "15% OFF",
  },
];

export default function FeaturedProducts() {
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

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => (
          <div
            key={product.id}
            className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[#F7FAF5] p-5 sm:h-56">
              <span className="absolute left-3 top-3 z-10 rounded-full bg-[#16852B] px-2.5 py-1 text-[10px] font-bold text-white sm:text-xs">
                {product.discount}
              </span>

              <button
                type="button"
                disabled
                aria-label={`Save ${product.name} to wishlist (coming soon)`}
                title="Wishlist coming soon"
                className="absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm"
              >
                <Heart size={17} />
              </button>

              <Link href={`/products/${product.id}`} className="relative h-full w-full">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-contain transition duration-500 group-hover:scale-110"
                />
              </Link>
            </div>

            <div className="p-3 sm:p-5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#16852B] sm:text-xs">
                {product.category}
              </p>

              <Link href={`/products/${product.id}`}>
                <h3 className="mt-1 truncate text-sm font-bold text-[#202820] transition hover:text-[#16852B] sm:text-base">
                  {product.name}
                </h3>
              </Link>

              <div className="mt-2 flex items-center gap-1">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                <span className="text-xs font-bold text-gray-700">{product.rating}</span>
                <span className="text-xs text-gray-400">({product.unit})</span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-base font-extrabold text-[#16852B] sm:text-lg">
                  ৳{product.price}
                </span>
                <span className="text-xs text-gray-400 line-through">৳{product.oldPrice}</span>
              </div>

              <button
                type="button"
                disabled
                title="Cart coming soon"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[#16852B]/40 bg-gray-50 py-2.5 text-xs font-bold text-[#16852B]/60 sm:text-sm"
              >
                <ShoppingCart size={16} />
                Add to Cart
              </button>

              <Link
                href={`/products/${product.id}`}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#16852B] py-2.5 text-xs font-bold text-white transition hover:bg-[#116B22] sm:text-sm"
              >
                View Product
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
