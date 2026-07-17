'use client';

import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import type { ProductDTO } from '@/lib/types';
import { formatPrice } from '@/lib/utils';

// Horizontal card used by the shop's "list" view.
export function ProductListRow({ product }: { product: ProductDTO }) {
  const onSale = product.salePrice != null && product.salePrice < product.price;
  const soldOut = product.stock <= 0;
  const secondImage = product.images[1] ?? product.images[0];

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex gap-5 border border-sand bg-white p-3 transition-colors hover:border-ink/40 sm:gap-6 sm:p-4"
    >
      <div className="relative aspect-[3/4] w-28 shrink-0 overflow-hidden bg-sand sm:w-36">
        <SafeImage
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="144px"
          className="object-cover transition-opacity duration-500 group-hover:opacity-0"
        />
        <SafeImage
          src={secondImage}
          alt=""
          aria-hidden
          fill
          sizes="144px"
          className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        {onSale && !soldOut && (
          <span className="absolute left-2 top-2 bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white">
            Sale
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col py-1">
        {product.category && (
          <p className="text-[11px] uppercase tracking-widest text-ink-muted">{product.category.name}</p>
        )}
        <h3 className="mt-1 font-display text-lg font-semibold transition-colors group-hover:text-accent">
          {product.name}
        </h3>
        <p className="mt-2 line-clamp-2 max-w-prose text-sm text-ink-muted">{product.description}</p>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
          <span>{product.sizes.slice(0, 6).join(' · ')}</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-center gap-2">
            {onSale ? (
              <>
                <span className="font-medium text-accent">{formatPrice(product.salePrice!)}</span>
                <span className="text-sm text-ink-muted line-through">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="font-medium">{formatPrice(product.price)}</span>
            )}
          </div>
          <span className={`text-xs uppercase tracking-widest ${soldOut ? 'text-accent' : 'text-ink-muted'}`}>
            {soldOut ? 'Sold out' : product.stock <= 10 ? `Only ${product.stock} left` : 'In stock'}
          </span>
        </div>
      </div>
    </Link>
  );
}
