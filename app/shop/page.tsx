import type { Metadata } from 'next';
import { ShopBrowser } from '@/components/shop/ShopBrowser';
import { getCategories, getFilterFacets } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Shop All',
  description: 'Browse the full Atelier collection — women, men, kids and accessories.',
};

// Categories and filter facets are catalogue-driven; render per request.
export const dynamic = 'force-dynamic';

export default async function ShopPage() {
  const [categories, facets] = await Promise.all([getCategories(), getFilterFacets()]);

  return (
    <>
      <div className="border-b border-sand bg-sand/30">
        <div className="container-x py-14 text-center">
          <p className="eyebrow">The collection</p>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Shop All</h1>
          <p className="mx-auto mt-4 max-w-md text-sm text-ink-soft">
            Considered pieces in natural fabrics. Filter by category, size, colour and price.
          </p>
        </div>
      </div>
      <ShopBrowser facets={facets} categories={categories} />
    </>
  );
}
