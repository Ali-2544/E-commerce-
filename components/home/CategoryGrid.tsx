import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import type { CategoryDTO } from '@/lib/types';

// Editorial 4x2 mosaic. Placement is explicit rather than relying on flow:
// a col-span-2 hero tile plus three 1-col tiles adds up to 5 tracks in a 4-col
// grid, which silently wraps and strands the last tile on its own row.
// Here tile 0 fills cols 1-2 across both rows, tiles 1/2 take cols 3 and 4 on
// row 1, and tile 3 spans cols 3-4 on row 2 — the grid is filled exactly.
const PLACEMENT = [
  'lg:col-span-2 lg:row-span-2 col-span-2 aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto',
  'aspect-[3/4] lg:aspect-auto',
  'aspect-[3/4] lg:aspect-auto',
  'col-span-2 aspect-[16/9] lg:col-span-2 lg:aspect-auto',
];

// The mosaic's first tile is the visual anchor, so the order is editorial
// rather than alphabetical — otherwise "Accessories" wins the hero slot purely
// by spelling. Anything not listed keeps its incoming order and follows.
const PREFERRED_ORDER = ['women', 'men', 'kids', 'accessories'];

function orderForMosaic(categories: CategoryDTO[]): CategoryDTO[] {
  const rank = (slug: string) => {
    const i = PREFERRED_ORDER.indexOf(slug);
    return i === -1 ? PREFERRED_ORDER.length : i;
  };
  return [...categories].sort((a, b) => rank(a.slug) - rank(b.slug));
}

export function CategoryGrid({ categories }: { categories: CategoryDTO[] }) {
  // Sale gets its own promo banner, so it's excluded from the mosaic.
  const featured = orderForMosaic(categories.filter((c) => c.slug !== 'sale')).slice(0, 4);
  if (featured.length === 0) return null;

  return (
    <section className="container-x py-20 lg:py-28">
      <div className="mb-10 flex items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-ink/30" />
            <p className="eyebrow">Find your fit</p>
          </div>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Shop by Category
          </h2>
        </div>
        <Link
          href="/shop"
          className="group hidden shrink-0 items-center gap-2 text-xs uppercase tracking-widest hover:text-accent sm:inline-flex"
        >
          View all
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:grid-rows-2 lg:h-[640px]">
        {featured.map((cat, i) => (
          <Link
            key={cat.id}
            href={`/shop/${cat.slug}`}
            className={`group relative overflow-hidden bg-sand ${PLACEMENT[i] ?? 'aspect-[3/4]'}`}
          >
            <SafeImage
              src={cat.image}
              alt={cat.name}
              fill
              sizes="(max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
            />
            {/* bottom scrim keeps the label readable on any photo */}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent transition-opacity duration-500 group-hover:from-ink/90" />

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
              <div>
                <h3 className={`font-display font-semibold text-bone ${i === 0 ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>
                  {cat.name}
                </h3>
                {cat.productCount !== undefined && (
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-bone/60">
                    {cat.productCount} {cat.productCount === 1 ? 'piece' : 'pieces'}
                  </p>
                )}
              </div>
              <span className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-bone/40 text-bone transition-all duration-300 group-hover:border-bone group-hover:bg-bone group-hover:text-ink">
                →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
