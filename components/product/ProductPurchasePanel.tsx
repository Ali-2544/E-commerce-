'use client';

import { useState } from 'react';
import type { ProductDTO } from '@/lib/types';
import { useCart } from '@/lib/store/cart';
import { useToast } from '@/lib/store/toast';
import { formatPrice, cn } from '@/lib/utils';
import { LOW_STOCK_THRESHOLD } from '@/lib/constants';

export function ProductPurchasePanel({ product }: { product: ProductDTO }) {
  const addItem = useCart((s) => s.addItem);
  const showToast = useToast((s) => s.show);

  const [size, setSize] = useState<string | null>(product.sizes[0] ?? null);
  const [color, setColor] = useState<string | null>(product.colors[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const onSale = product.salePrice != null && product.salePrice < product.price;
  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= LOW_STOCK_THRESHOLD;

  const handleAdd = async () => {
    if (!size || !color) {
      showToast('Please select a size and colour', 'error');
      return;
    }
    setAdding(true);
    const res = await addItem(product, size, color, quantity);
    setAdding(false);
    if (res.ok) {
      showToast(`${product.name} added to your bag`, 'success');
    } else {
      showToast(res.error ?? 'Could not add to bag', 'error');
    }
  };

  return (
    <div>
      {product.category && (
        <p className="eyebrow">{product.category.name}</p>
      )}
      <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{product.name}</h1>

      <div className="mt-4 flex items-center gap-3">
        {onSale ? (
          <>
            <span className="text-2xl font-medium text-accent">{formatPrice(product.salePrice!)}</span>
            <span className="text-lg text-ink-muted line-through">{formatPrice(product.price)}</span>
          </>
        ) : (
          <span className="text-2xl font-medium">{formatPrice(product.price)}</span>
        )}
      </div>

      <p className="mt-6 text-sm leading-relaxed text-ink-soft">{product.description}</p>

      {/* size selector */}
      <div className="mt-8">
        <div className="mb-2 flex items-center justify-between">
          <span className="field-label mb-0">Size</span>
          {size && <span className="text-xs text-ink-muted">Selected: {size}</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={cn(
                'min-w-12 border px-4 py-2 text-sm uppercase tracking-wider transition-colors',
                size === s ? 'border-ink bg-ink text-bone' : 'border-sand hover:border-ink',
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* color selector */}
      <div className="mt-6">
        <span className="field-label">Colour</span>
        <div className="flex flex-wrap gap-2">
          {product.colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={cn(
                'border px-4 py-2 text-sm transition-colors',
                color === c ? 'border-ink bg-ink text-bone' : 'border-sand hover:border-ink',
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* quantity + stock */}
      <div className="mt-6 flex items-center gap-6">
        <div>
          <span className="field-label">Quantity</span>
          <div className="flex w-32 items-center justify-between border border-sand">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-4 py-2 text-ink-soft hover:text-accent"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="text-sm">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
              className="px-4 py-2 text-ink-soft hover:text-accent disabled:opacity-40"
              aria-label="Increase quantity"
              disabled={quantity >= product.stock}
            >
              +
            </button>
          </div>
        </div>
        <div className="pt-5">
          {soldOut ? (
            <span className="text-sm font-medium text-accent">Out of stock</span>
          ) : lowStock ? (
            <span className="text-sm text-accent">Only {product.stock} left</span>
          ) : (
            <span className="text-sm text-ink-muted">In stock</span>
          )}
        </div>
      </div>

      <button
        onClick={handleAdd}
        disabled={soldOut || adding}
        className="btn-primary mt-8 w-full"
      >
        {soldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to bag'}
      </button>

      <ul className="mt-8 space-y-2 border-t border-sand pt-6 text-xs text-ink-muted">
        <li>Free shipping on orders over $150</li>
        <li>Free 30-day returns</li>
        <li>Ethically made in limited runs</li>
      </ul>
    </div>
  );
}
