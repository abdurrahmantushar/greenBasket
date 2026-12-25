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
    <section className="mx-auto max-w-[1650px] px-4 pb-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-3 rounded-3xl border border-[#E8F0E7] bg-gradient-to-br from-[#F8FCF7] to-[#F0F7EF] p-4 shadow-sm sm:grid-cols-2 sm:gap-4 sm:p-6 lg:grid-cols-4 lg:gap-0 lg:p-7">
        {services.map((service, index) => {
          const Icon = service.icon;

          return (
            <div
              key={service.title}
              className={`group flex items-center gap-4 rounded-2xl p-4 transition-all duration-300 hover:bg-white hover:shadow-md sm:p-5 ${
                index !== 3
                  ? "lg:border-r lg:border-[#DFEADF] lg:rounded-xl"
                  : ""
              }`}
            >
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#16852B] shadow-sm ring-1 ring-[#E5F0E3] transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-[#16852B] group-hover:text-white group-hover:shadow-md">
                <Icon size={26} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-extrabold leading-5 text-[#202820] transition-colors duration-300 group-hover:text-[#16852B] sm:text-[15px]">
                  {service.title}
                </h3>

                <p className="mt-1.5 text-xs leading-5 text-gray-500 sm:text-[13px]">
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
