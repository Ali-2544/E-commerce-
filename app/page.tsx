import { Hero } from '@/components/home/Hero';
import { Marquee } from '@/components/home/Marquee';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { ProductRail } from '@/components/home/ProductRail';
import { PromoBanner } from '@/components/home/PromoBanner';
import { ValueProps } from '@/components/home/ValueProps';
import { StorySection } from '@/components/home/StorySection';
import { Newsletter } from '@/components/home/Newsletter';
import { getCategories, getFeaturedProducts, getNewArrivals } from '@/lib/data';

// Rendered per request: prices, stock and featured flags change in the admin
// panel and must never be frozen into a build-time snapshot.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [categories, featured, newArrivals] = await Promise.all([
    getCategories(),
    getFeaturedProducts(4),
    getNewArrivals(4),
  ]);

  const saleCategory = categories.find((c) => c.slug === 'sale');

  return (
    <>
      <Hero />
      <Marquee />
      <CategoryGrid categories={categories} />
      <ProductRail
        eyebrow="Editor's picks"
        title="Featured"
        description="The pieces our studio keeps reaching for this season."
        href="/shop"
        products={featured}
      />
      <PromoBanner category={saleCategory} />
      <StorySection />
      <ProductRail
        eyebrow="Just landed"
        title="New Arrivals"
        description="Fresh off the loom and into the collection."
        href="/shop"
        products={newArrivals}
        tone="dark"
      />
      <ValueProps />
      <Newsletter />
    </>
  );
}
