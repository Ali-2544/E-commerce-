'use client';

import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import { useEffect } from 'react';
import { useCart } from '@/lib/store/cart';
import { useToast } from '@/lib/store/toast';
import { formatPrice } from '@/lib/utils';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/constants';

export function CartDrawer() {
  const { isOpen, close, items } = useCart();
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeItem = useCart((s) => s.removeItem);
  const subtotal = useCart((s) => s.subtotal());
  const showToast = useToast((s) => s.show);

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleQty = async (key: string, qty: number) => {
    const res = await updateQuantity(key, qty);
    if (!res.ok && res.error) showToast(res.error, 'error');
  };

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <>
      {/* overlay */}
      <div
        onClick={close}
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-[60] bg-ink/40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* panel */}
      <aside
        role="dialog"
        aria-label="Shopping bag"
        className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-bone shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-sand px-6 py-5">
          <h2 className="font-display text-xl font-semibold">
            Your Bag {items.length > 0 && <span className="text-ink-muted">({items.length})</span>}
          </h2>
          <button onClick={close} aria-label="Close cart" className="hover:text-accent">
            <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.5">
              <line x1="5" y1="5" x2="17" y2="17" />
              <line x1="17" y1="5" x2="5" y2="17" />
            </svg>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-display text-lg">Your bag is empty</p>
            <p className="text-sm text-ink-muted">Discover pieces made to be lived in.</p>
            <button onClick={close} className="btn-outline mt-2">
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {subtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="mb-4 border border-sand bg-white px-4 py-3 text-xs text-ink-soft">
                  You&apos;re {formatPrice(remaining)} away from free shipping.
                </p>
              )}
              <ul className="divide-y divide-sand">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-4">
                    <Link href={`/product/${item.slug}`} onClick={close} className="relative h-24 w-20 shrink-0 overflow-hidden bg-sand">
                      {item.image && (
                        <SafeImage src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-2">
                        <Link href={`/product/${item.slug}`} onClick={close} className="text-sm font-medium hover:text-accent">
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item.key)}
                          aria-label="Remove item"
                          className="text-ink-muted hover:text-accent"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
                            <line x1="4" y1="4" x2="12" y2="12" />
                            <line x1="12" y1="4" x2="4" y2="12" />
                          </svg>
                        </button>
                      </div>
                      <p className="mt-1 text-xs uppercase tracking-wider text-ink-muted">
                        {item.size} · {item.color}
                      </p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center border border-sand">
                          <button
                            onClick={() => handleQty(item.key, item.quantity - 1)}
                            className="px-2.5 py-1 text-ink-soft hover:text-accent"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="min-w-8 text-center text-sm">{item.quantity}</span>
                          <button
                            onClick={() => handleQty(item.key, item.quantity + 1)}
                            className="px-2.5 py-1 text-ink-soft hover:text-accent"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <p className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-sand px-6 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="uppercase tracking-widest text-ink-soft">Subtotal</span>
                <span className="font-display text-lg font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">Shipping &amp; taxes calculated at checkout.</p>
              <Link href="/checkout" onClick={close} className="btn-primary mt-4 w-full">
                Checkout
              </Link>
              <Link href="/cart" onClick={close} className="btn-ghost mt-1 w-full">
                View full bag
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
