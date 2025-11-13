import Hero from '@/components/home/Hero';
import CategoryCarousel from '@/components/home/CategoryCarousel';
import ProductCarousel from '@/components/home/ProductCarousel';
import BrandStrip from '@/components/home/BrandStrip';
import TrustBadges from '@/components/home/TrustBadges';

export default function HomePage() {
  return (
    <div className="space-y-12">
      <Hero />
      <CategoryCarousel />
      <ProductCarousel title="Top Deals" />
      <BrandStrip />
      <ProductCarousel title="New Arrivals" />
      <TrustBadges />
    </div>
  );
}

