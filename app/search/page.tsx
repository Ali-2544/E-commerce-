import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SearchClient } from '@/components/search/SearchClient';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search the Atelier collection.',
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-12">
          <ProductGridSkeleton count={8} />
        </div>
      }
    >
      <SearchClient />
    </Suspense>
  );
}
