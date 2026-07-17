'use client';

import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import type { ProductDTO } from '@/lib/types';
import { formatPrice, cn } from '@/lib/utils';

export function ProductCard({
  product,
  priority = false,
  tone = 'light',
}: {
  product: ProductDTO;
  priority?: boolean;
  tone?: 'light' | 'dark';
}) {
  const onSale = product.salePrice != null && product.salePrice < product.price;
  const secondImage = product.images[1] ?? product.images[0];
  const soldOut = product.stock <= 0;
  const dark = tone === 'dark';

  const discount = onSale
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-sand">
        <SafeImage
          src={product.images[0]}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-all duration-[900ms] ease-out group-hover:scale-[1.06] group-hover:opacity-0"
        />
        <SafeImage
          src={secondImage}
          alt=""
          aria-hidden
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover opacity-0 transition-all duration-[900ms] ease-out group-hover:scale-[1.06] group-hover:opacity-100"
        />

        {/* badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {onSale && !soldOut && (
            <span className="bg-accent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
              −{discount}%
            </span>
          )}
          {soldOut && (
            <span className="bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-bone">
              Sold Out
            </span>
          )}
        </div>

        {/* hover affordance — slides up from the bottom edge */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-ink/90 py-3 text-center opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
          <span className="text-[11px] uppercase tracking-[0.2em] text-bone">
            {soldOut ? 'View details' : 'View product'}
          </span>
        </div>
      </div>

      <div className="mt-3 space-y-1">
        {product.category && (
          <p className={cn('text-[11px] uppercase tracking-widest', dark ? 'text-bone/50' : 'text-ink-muted')}>
            {product.category.name}
          </p>
        )}
        <h3
          className={cn(
            'text-sm font-medium transition-colors',
            dark ? 'text-bone group-hover:text-accent' : 'text-ink group-hover:text-accent',
          )}
        >
          {product.name}
        </h3>
        <div className="flex items-center gap-2 text-sm">
          {onSale ? (
            <>
              <span className="font-medium text-accent">{formatPrice(product.salePrice!)}</span>
              <span className={cn('line-through', dark ? 'text-bone/40' : 'text-ink-muted')}>
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className={cn('font-medium', dark && 'text-bone')}>{formatPrice(product.price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
