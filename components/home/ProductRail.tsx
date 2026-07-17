import Link from 'next/link';
import type { ProductDTO } from '@/lib/types';
import { ProductCard } from '@/components/product/ProductCard';

interface ProductRailProps {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  products: ProductDTO[];
  tone?: 'light' | 'dark';
}

export function ProductRail({
  eyebrow,
  title,
  description,
  href,
  products,
  tone = 'light',
}: ProductRailProps) {
  if (products.length === 0) return null;
  const dark = tone === 'dark';

  return (
    <section className={dark ? 'bg-ink py-20 lg:py-28' : 'py-20 lg:py-24'}>
      <div className="container-x">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <span className={`h-px w-8 ${dark ? 'bg-bone/40' : 'bg-ink/30'}`} />
              <p className={`eyebrow ${dark ? 'text-bone/70' : ''}`}>{eyebrow}</p>
            </div>
            <h2
              className={`mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl ${
                dark ? 'text-bone' : ''
              }`}
            >
              {title}
            </h2>
            {description && (
              <p className={`mt-3 text-sm leading-relaxed ${dark ? 'text-bone/70' : 'text-ink-soft'}`}>
                {description}
              </p>
            )}
          </div>
          {href && (
            <Link
              href={href}
              className={`group inline-flex shrink-0 items-center gap-2 border-b pb-1 text-xs uppercase tracking-widest transition-colors ${
                dark
                  ? 'border-bone/30 text-bone hover:border-bone'
                  : 'border-ink/20 text-ink hover:border-ink hover:text-accent'
              }`}
            >
              View all
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 4).map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} tone={tone} />
          ))}
        </div>
      </div>
    </section>
  );
}
