
import {
  Headset,
  Leaf,
  ShieldCheck,
  Truck,
} from "lucide-react";

const benefits = [
  {
    icon: Leaf,
    title: "100% Fresh Products",
    description:
      "We carefully select fresh and quality groceries for your healthy lifestyle.",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    description:
      "Get your daily groceries delivered quickly and safely to your doorstep.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: ShieldCheck,
    title: "Secure Shopping",
    description:
      "Enjoy a safe and reliable shopping experience with secure payment options.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: Headset,
    title: "Friendly Support",
    description:
      "Our dedicated support team is always ready to help you with your needs.",
    color: "bg-purple-100 text-purple-600",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-[#F5FAF2] py-16 sm:py-20">
      <div className="mx-auto max-w-[1650px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-[2px] text-[#16852B]">
            Why GreenBasket
          </span>

          <h2 className="mt-3 text-2xl font-extrabold text-[#202820] sm:text-3xl lg:text-4xl">
            Why Choose GreenBasket?
          </h2>

          <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
            We make grocery shopping easier, fresher, and more convenient
            for you and your family.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="group rounded-2xl border border-gray-100 bg-white p-6 text-center transition duration-300 hover:-translate-y-2 hover:border-green-100 hover:shadow-xl sm:p-8"
              >
                <div
                  className={`mx-auto flex size-16 items-center justify-center rounded-2xl ${benefit.color} transition duration-300 group-hover:scale-110`}
                >
                  <Icon size={30} strokeWidth={1.8} />
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#202820]">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
