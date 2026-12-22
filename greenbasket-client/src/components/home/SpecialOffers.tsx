
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";

const offers = [
  {
    id: 1,
    label: "DEAL OF THE DAY",
    title: "Fresh Fruits",
    highlight: "Up to 40% OFF",
    description: "Get the freshest fruits at amazing prices.",
    image: "/images/offers/deal-of-the-day.png",
    href: "/shop?offer=fruits",
    background: "bg-[#EAF7E9]",
    badge: "Limited Time",
  },
  {
    id: 2,
    label: "WEEKEND SPECIAL",
    title: "Organic Vegetables",
    highlight: "Up to 30% OFF",
    description: "Healthy choices for a healthier lifestyle.",
    image: "/images/offers/weekend-special.png",
    href: "/shop?offer=vegetables",
    background: "bg-[#FFF2E3]",
    badge: "Weekend Deal",
  },
  {
    id: 3,
    label: "SPECIAL BENEFIT",
    title: "Free Delivery",
    highlight: "On Your First Order",
    description: "Enjoy fresh groceries delivered to your doorstep.",
    image: "/images/offers/free-delivery.png",
    href: "/shop",
    background: "bg-[#E8F3FF]",
    badge: "New Customers",
  },
];

export default function SpecialOffers() {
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

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className={`group relative min-h-[270px] overflow-hidden rounded-2xl ${offer.background} p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-7`}
          >
            <div className="relative z-10 max-w-[62%]">
              <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#16852B] sm:text-xs">
                {offer.badge}
              </span>

              <p className="mt-5 text-[10px] font-bold tracking-[2px] text-gray-500 sm:text-xs">
                {offer.label}
              </p>

              <h3 className="mt-2 text-xl font-extrabold leading-tight text-[#202820] sm:text-2xl">
                {offer.title}
              </h3>

              <p className="mt-2 text-base font-extrabold text-[#16852B] sm:text-lg">
                {offer.highlight}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-gray-600 sm:text-sm">
                {offer.description}
              </p>

              <Link
                href={offer.href}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#16852B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#116B22] sm:text-sm"
              >
                Shop Now <ArrowRight size={15} />
              </Link>
            </div>

            <div className="absolute -bottom-2 -right-3 h-[75%] w-[48%] transition duration-500 group-hover:scale-105 sm:w-[52%]">
              <Image
                src={offer.image}
                alt={offer.title}
                fill
                sizes="(max-width: 768px) 45vw, 250px"
                className="object-contain object-bottom"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

