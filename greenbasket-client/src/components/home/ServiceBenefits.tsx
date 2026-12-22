
import {
  Headset,
  Leaf,
  ShieldCheck,
  Wallet,
} from "lucide-react";

const services = [
  {
    icon: Wallet,
    title: "100% Secure Payment",
    description: "Your payments are safe with us.",
  },
  {
    icon: Headset,
    title: "Customer Support",
    description: "We are here to help you 24/7.",
  },
  {
    icon: ShieldCheck,
    title: "Money Back Guarantee",
    description: "Get your money back within 7 days.",
  },
  {
    icon: Leaf,
    title: "Trusted by Thousands",
    description: "Join thousands of happy customers.",
  },
];

export default function ServiceBenefits() {
  return (
    <section className="mx-auto max-w-[1650px] px-4 pb-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-5 rounded-2xl bg-[#F5FAF6] px-6 py-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:px-8">
        {services.map((service, index) => {
          const Icon = service.icon;

          return (
            <div
              key={service.title}
              className={`flex items-center gap-4 ${
                index !== 3
                  ? "lg:border-r lg:border-gray-200 lg:pr-5"
                  : ""
              } ${index !== 0 ? "lg:pl-5" : ""}`}
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#E5F4E3] text-[#16852B]">
                <Icon size={25} strokeWidth={1.7} />
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-[#202820]">
                  {service.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                  {service.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
