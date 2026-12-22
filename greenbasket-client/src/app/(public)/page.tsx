import CategorySection from "@/components/home/CategorySection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import HeroSection from "@/components/home/Herosection";
import PromoNewsletter from "@/components/home/PromoNewsletter";
import ServiceBenefits from "@/components/home/ServiceBenefits";
import SpecialOffers from "@/components/home/SpecialOffers";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export default function Page() {
  return (
    <main>
      <HeroSection/>
      <CategorySection/>
      <SpecialOffers/>
      <FeaturedProducts/>
      <WhyChooseUs/>
      <PromoNewsletter/>
      <ServiceBenefits/>
    </main>
  );
}
