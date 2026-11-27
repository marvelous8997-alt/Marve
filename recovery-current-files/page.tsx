
import ImagePromoSection from "@/src/components/common/home/ImagePromoSection";
import CategorySection from "@/src/components/common/home/CategorySection";
import TopCategoriesSection from "@/src/components/common/home/TopCategoriesSection";
import BestsellersSection from "@/src/components/common/home/BestsellersSection";
import NewArrivalsSection from "@/src/components/common/home/NewArrivalsSection";
import CouponOfferSection from "@/src/components/common/home/CouponOfferSection";

export default function HomePage() {
  return (
    <main className="w-full flex-1">
      {/* Hero Banner */}
      <ImagePromoSection />

      {/* Categories */}
      <CategorySection />

      {/* Top Categories & Subcategories */}
      <TopCategoriesSection />

      {/* Bestselling Products */}
      <BestsellersSection />

      {/* New Arrivals */}
      <NewArrivalsSection />

      {/* Coupon & Offers */}
      <CouponOfferSection />
    </main>
  );
}
