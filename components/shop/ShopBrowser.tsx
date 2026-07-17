'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/fetcher';
import { useDebounce } from '@/lib/hooks';
import type { ProductListResponse, CategoryDTO } from '@/lib/types';
import { productSortValues } from '@/lib/validations';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';
import { ProductListRow } from '@/components/product/ProductListRow';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';

interface ShopBrowserProps {
  facets: { sizes: string[]; colors: string[] };
  lockedCategory?: string; // slug — hides the category selector
  categories?: CategoryDTO[]; // for the /shop category filter
}

const SORT_LABELS: Record<(typeof productSortValues)[number], string> = {
  newest: 'Newest',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  'name-asc': 'Alphabetical',
};

// Preset price bands. `min`/`max` are undefined-safe so "Any" clears the range.
const PRICE_BANDS = [
  { label: 'Any price', min: undefined, max: undefined },
  { label: 'Under $50', min: undefined, max: 50 },
  { label: '$50 – $100', min: 50, max: 100 },
  { label: '$100 – $200', min: 100, max: 200 },
  { label: 'Over $200', min: 200, max: undefined },
] as const;

type ViewMode = 'grid' | 'list';

export function ShopBrowser({ facets, lockedCategory, categories }: ShopBrowserProps) {
  const [category, setCategory] = useState<string | undefined>(lockedCategory);
  const [size, setSize] = useState<string | undefined>();
  const [color, setColor] = useState<string | undefined>();
  const [priceBand, setPriceBand] = useState(0); // index into PRICE_BANDS
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStock, setInStock] = useState(false);
  const [onSale, setOnSale] = useState(false);
  const [sort, setSort] = useState<(typeof productSortValues)[number]>('newest');
  const [page, setPage] = useState(1);
  const [view, setView] = useState<ViewMode>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [data, setData] = useState<ProductListResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const debouncedMin = useDebounce(minPrice, 500);
  const debouncedMax = useDebounce(maxPrice, 500);

  // Restore the saved grid/list preference on mount.
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('atelier-shop-view') : null;
    if (saved === 'grid' || saved === 'list') setView(saved);
  }, []);

  const chooseView = (v: ViewMode) => {
    setView(v);
    try {
      window.localStorage.setItem('atelier-shop-view', v);
    } catch {
      /* ignore storage errors */
    }
  };

  // Selecting a preset band overrides the custom inputs, and vice versa.
  const chooseBand = (i: number) => {
    setPriceBand(i);
    setMinPrice('');
    setMaxPrice('');
  };
  const band = PRICE_BANDS[priceBand];
  const effMin = minPrice || (band.min !== undefined ? String(band.min) : '');
  const effMax = maxPrice || (band.max !== undefined ? String(band.max) : '');

  // Reset to page 1 whenever a filter changes.
  useEffect(() => {
    setPage(1);
  }, [category, size, color, debouncedMin, debouncedMax, priceBand, inStock, onSale, sort]);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (size) params.set('size', size);
    if (color) params.set('color', color);
    if (effMin) params.set('minPrice', effMin);
    if (effMax) params.set('maxPrice', effMax);
    if (inStock) params.set('inStock', 'true');
    if (onSale) params.set('onSale', 'true');
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('pageSize', '12');
    return params.toString();
  }, [category, size, color, effMin, effMax, inStock, onSale, sort, page]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch<ProductListResponse>(`/api/products?${query}`)
      .then((res) => active && setData(res))
      .catch(() => active && setData(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [query]);

  const clearAll = () => {
    setSize(undefined);
    setColor(undefined);
    setPriceBand(0);
    setMinPrice('');
    setMaxPrice('');
    setInStock(false);
    setOnSale(false);
    if (!lockedCategory) setCategory(undefined);
  };

  const activeCount =
    (size ? 1 : 0) +
    (color ? 1 : 0) +
    (priceBand > 0 || minPrice || maxPrice ? 1 : 0) +
    (inStock ? 1 : 0) +
    (onSale ? 1 : 0) +
    (!lockedCategory && category ? 1 : 0);

  const filters = (
    <div className="space-y-7">
      {!lockedCategory && categories && (
        <FilterGroup title="Category">
          <div className="relative">
            <select
              value={category ?? ''}
              onChange={(e) => setCategory(e.target.value || undefined)}
              className="field appearance-none pr-9"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                  {c.productCount !== undefined ? ` (${c.productCount})` : ''}
                </option>
              ))}
            </select>
            <Chevron />
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Size">
        <div className="flex flex-wrap gap-2">
          {facets.sizes.map((s) => (
            <button
              key={s}
              onClick={() => setSize(size === s ? undefined : s)}
              className={cn(
                'min-w-10 border px-3 py-1.5 text-xs uppercase tracking-wider transition-colors',
                size === s ? 'border-ink bg-ink text-bone' : 'border-sand hover:border-ink',
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </FilterGroup>

      {/* Colours as a dropdown — the palette is long, so a list would dominate
          the sidebar. */}
      <FilterGroup title="Colour">
        <div className="relative">
          <select
            value={color ?? ''}
            onChange={(e) => setColor(e.target.value || undefined)}
            className="field appearance-none pr-9"
          >
            <option value="">All colours</option>
            {facets.colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <Chevron />
        </div>
      </FilterGroup>

      <FilterGroup title="Price">
        <div className="flex flex-col gap-1.5">
          {PRICE_BANDS.map((b, i) => (
            <label key={b.label} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="price-band"
                checked={priceBand === i && !minPrice && !maxPrice}
                onChange={() => chooseBand(i)}
              />
              <span className={priceBand === i && !minPrice && !maxPrice ? 'text-ink' : 'text-ink-soft'}>
                {b.label}
              </span>
            </label>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="field py-2"
            aria-label="Minimum price"
          />
          <span className="text-ink-muted">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="field py-2"
            aria-label="Maximum price"
          />
        </div>
      </FilterGroup>

      <FilterGroup title="Availability">
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
            In stock only
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={onSale} onChange={(e) => setOnSale(e.target.checked)} />
            On sale only
          </label>
        </div>
      </FilterGroup>

      {activeCount > 0 && (
        <button onClick={clearAll} className="text-xs uppercase tracking-widest text-accent hover:underline">
          Clear all filters ({activeCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="container-x py-10">
      <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-12">
        {/* desktop filters */}
        <aside className="hidden lg:block">{filters}</aside>

        <div>
          {/* toolbar */}
          <div className="mb-6 flex items-center justify-between gap-4 border-b border-sand pb-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="text-xs uppercase tracking-widest lg:hidden"
              >
                Filters{activeCount > 0 ? ` (${activeCount})` : ''}
              </button>
              <p className="hidden text-sm text-ink-muted lg:block">
                {data ? `${data.total} ${data.total === 1 ? 'item' : 'items'}` : ' '}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* view toggle */}
              <div className="hidden items-center border border-sand sm:flex">
                <button
                  onClick={() => chooseView('grid')}
                  aria-label="Grid view"
                  aria-pressed={view === 'grid'}
                  className={cn('p-2', view === 'grid' ? 'bg-ink text-bone' : 'text-ink-muted hover:text-ink')}
                >
                  <GridIcon />
                </button>
                <button
                  onClick={() => chooseView('list')}
                  aria-label="List view"
                  aria-pressed={view === 'list'}
                  className={cn('p-2', view === 'list' ? 'bg-ink text-bone' : 'text-ink-muted hover:text-ink')}
                >
                  <ListIcon />
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs uppercase tracking-widest">
                <span className="hidden text-ink-muted sm:inline">Sort</span>
                <div className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as typeof sort)}
                    className="appearance-none border border-sand bg-white py-2 pl-3 pr-8 text-xs focus:border-ink focus:outline-none"
                  >
                    {productSortValues.map((v) => (
                      <option key={v} value={v}>
                        {SORT_LABELS[v]}
                      </option>
                    ))}
                  </select>
                  <Chevron />
                </div>
              </label>
            </div>
          </div>

          {/* results */}
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : !data || data.products.length === 0 ? (
            <EmptyState
              title="No pieces match those filters"
              description="Try removing a filter or widening your price range."
              action={activeCount > 0 ? { label: 'Clear filters', onClick: clearAll } : undefined}
            />
          ) : view === 'grid' ? (
            <>
              <ProductGrid products={data.products} />
              {data.totalPages > 1 && (
                <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
              )}
            </>
          ) : (
            <>
              <div className="flex flex-col gap-3">
                {data.products.map((p) => (
                  <ProductListRow key={p.id} product={p} />
                ))}
              </div>
              {data.totalPages > 1 && (
                <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
              )}
            </>
          )}
        </div>
      </div>

      {/* mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85%] overflow-y-auto bg-bone p-6">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-xl">Filters</h3>
              <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                ✕
              </button>
            </div>
            {filters}
            <button onClick={() => setMobileFiltersOpen(false)} className="btn-primary mt-8 w-full">
              View results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink">{title}</h3>
      {children}
    </div>
  );
}

function Chevron() {
  return (
    <svg
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <rect x="1" y="1" width="6" height="6" />
      <rect x="9" y="1" width="6" height="6" />
      <rect x="1" y="9" width="6" height="6" />
      <rect x="9" y="9" width="6" height="6" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <line x1="5" y1="3" x2="15" y2="3" />
      <line x1="5" y1="8" x2="15" y2="8" />
      <line x1="5" y1="13" x2="15" y2="13" />
      <rect x="1" y="2" width="2" height="2" fill="currentColor" stroke="none" />
      <rect x="1" y="7" width="2" height="2" fill="currentColor" stroke="none" />
      <rect x="1" y="12" width="2" height="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  return (
    <div className="mt-14 flex items-center justify-center gap-2">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="border border-sand px-4 py-2 text-xs uppercase tracking-widest disabled:opacity-40 enabled:hover:border-ink"
      >
        Prev
      </button>
      {Array.from({ length: totalPages }).map((_, i) => {
        const p = i + 1;
        return (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={cn(
              'h-9 w-9 text-sm transition-colors',
              p === page ? 'bg-ink text-bone' : 'hover:text-accent',
            )}
          >
            {p}
          </button>
        );
      })}
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="border border-sand px-4 py-2 text-xs uppercase tracking-widest disabled:opacity-40 enabled:hover:border-ink"
      >
        Next
      </button>
    </div>
  );
}
