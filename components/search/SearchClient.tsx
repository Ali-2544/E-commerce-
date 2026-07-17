'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/fetcher';
import { useDebounce } from '@/lib/hooks';
import type { ProductListResponse } from '@/lib/types';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';

export function SearchClient() {
  const params = useSearchParams();
  const router = useRouter();
  const initial = params.get('q') ?? '';

  const [term, setTerm] = useState(initial);
  const debounced = useDebounce(term, 350);
  const [data, setData] = useState<ProductListResponse | null>(null);
  const [loading, setLoading] = useState(false);

  // Keep the URL in sync with the debounced term (shareable results).
  useEffect(() => {
    const q = debounced.trim();
    router.replace(q ? `/search?q=${encodeURIComponent(q)}` : '/search', { scroll: false });
  }, [debounced, router]);

  useEffect(() => {
    const q = debounced.trim();
    if (!q) {
      setData(null);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    apiFetch<ProductListResponse>(`/api/products?search=${encodeURIComponent(q)}&pageSize=24`)
      .then((res) => active && setData(res))
      .catch(() => active && setData(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [debounced]);

  const trimmed = debounced.trim();

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Search</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Find your piece</h1>
        <div className="mt-6 flex items-center gap-3 border-b-2 border-ink pb-2">
          <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="9" cy="9" r="6" />
            <line x1="14" y1="14" x2="18" y2="18" />
          </svg>
          <input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search for dresses, jackets, denim…"
            className="flex-1 bg-transparent py-2 text-lg focus:outline-none"
            aria-label="Search products"
          />
          {term && (
            <button onClick={() => setTerm('')} aria-label="Clear search" className="text-ink-muted hover:text-accent">
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="mt-12">
        {!trimmed ? (
          <EmptyState
            title="Start typing to search"
            description="Search across the entire Atelier catalogue by name or description."
          />
        ) : loading ? (
          <ProductGridSkeleton count={8} />
        ) : data && data.products.length > 0 ? (
          <>
            <p className="mb-8 text-sm text-ink-muted">
              {data.total} {data.total === 1 ? 'result' : 'results'} for “{trimmed}”
            </p>
            <ProductGrid products={data.products} />
          </>
        ) : (
          <EmptyState
            title={`No results for “${trimmed}”`}
            description="Check your spelling or try a more general term."
            action={{ label: 'Browse all', href: '/shop' }}
          />
        )}
      </div>
    </div>
  );
}
