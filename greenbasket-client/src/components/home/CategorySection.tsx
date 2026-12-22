import Image from "next/image";
import Link from "next/link";
import { Grid3X3 } from "lucide-react";

const categories = [
  {
    name: "Fruits & Vegetables",
    image: "/images/categories/fruits-vegetables.png",
    href: "/shop?category=Fruits%20%26%20Vegetables",
    bg: "bg-green-50",
  },
  {
    name: "Dairy & Eggs",
    image: "/images/categories/dairy-eggs.png",
    href: "/shop?category=Dairy%20%26%20Eggs",
    bg: "bg-sky-50",
  },
  {
    name: "Meat & Fish",
    image: "/images/categories/meat-fish.png",
    href: "/shop?category=Meat%20%26%20Fish",
    bg: "bg-rose-50",
  },
  {
    name: "Bakery & Snacks",
    image: "/images/categories/bakery-snacks.png",
    href: "/shop?category=Bakery%20%26%20Snacks",
    bg: "bg-orange-50",
  },
  {
    name: "Beverages",
    image: "/images/categories/beverages.png",
    href: "/shop?category=Beverages",
    bg: "bg-amber-50",
  },
  {
    name: "Rice & Pulses",
    image: "/images/categories/rice-pulses.png",
    href: "/shop?category=Rice%20%26%20Pulses",
    bg: "bg-yellow-50",
  },
  {
    name: "Personal Care",
    image: "/images/categories/personal-care.png",
    href: "/shop?category=Personal%20Care",
    bg: "bg-purple-50",
  },
  {
    name: "Household Care",
    image: "/images/categories/household-care.png",
    href: "/shop?category=Household%20Care",
    bg: "bg-teal-50",
  },
];

export default function CategorySection() {
  return (
    <section className="mx-auto max-w-[1650px] px-4 pt-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-9">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={category.href}
            className="group flex flex-col items-center rounded-2xl border border-transparent bg-white px-2 py-4 transition duration-300 hover:-translate-y-1 hover:border-green-100 hover:shadow-lg hover:shadow-green-900/5"
          >
            <div
              className={`relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full ${category.bg} transition duration-300 group-hover:scale-105 sm:h-28 sm:w-28`}
            >
              <Image
                src={category.image}
                alt={category.name}
                fill
                sizes="112px"
                className="object-contain p-3 transition duration-500 group-hover:scale-110"
              />
            </div>

            <h3 className="mt-3 max-w-[130px] text-center text-sm font-semibold leading-5 text-gray-800 transition group-hover:text-[#16852B]">
              {category.name}
            </h3>
          </Link>
        ))}

        <Link
          href="/shop"
          className="group flex flex-col items-center rounded-2xl border border-transparent bg-white px-2 py-4 transition duration-300 hover:-translate-y-1 hover:border-green-100 hover:shadow-lg hover:shadow-green-900/5"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-50 text-[#16852B] transition duration-300 group-hover:scale-105 group-hover:bg-green-100 sm:h-28 sm:w-28">
            <Grid3X3 size={36} strokeWidth={1.7} />
          </div>

          <h3 className="mt-3 max-w-[130px] text-center text-sm font-semibold leading-5 text-gray-800 transition group-hover:text-[#16852B]">
            View All Categories
          </h3>
        </Link>
      </div>
    </section>
  );
}
