'use client';

import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import { useCart } from '@/lib/store/cart';
import { useToast } from '@/lib/store/toast';
import { formatPrice } from '@/lib/utils';
import { computeShipping, FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { EmptyState } from '@/components/ui/EmptyState';

export default function CartPage() {
  const items = useCart((s) => s.items);
  const hydrated = useCart((s) => s.hydrated);
  const subtotal = useCart((s) => s.subtotal());
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeItem = useCart((s) => s.removeItem);
  const showToast = useToast((s) => s.show);

  const shipping = computeShipping(subtotal);
  const total = subtotal + shipping;

  const handleQty = async (key: string, qty: number) => {
    const res = await updateQuantity(key, qty);
    if (!res.ok && res.error) showToast(res.error, 'error');
  };

  if (!hydrated) {
    return <div className="container-x py-20"><div className="skeleton h-64 w-full" /></div>;
  }

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <h1 className="mb-8 font-display text-4xl font-bold">Your Bag</h1>
        <EmptyState
          title="Your bag is empty"
          description="Once you add pieces to your bag, they’ll show up here."
          action={{ label: 'Start shopping', href: '/shop' }}
        />
      </div>
    );
  }

  return (
    <div className="container-x py-14">
      <h1 className="mb-10 font-display text-4xl font-bold">Your Bag</h1>

      <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
        {/* items */}
        <div>
          <ul className="divide-y divide-sand border-y border-sand">
            {items.map((item) => (
              <li key={item.key} className="flex gap-5 py-6">
                <Link href={`/product/${item.slug}`} className="relative h-32 w-24 shrink-0 overflow-hidden bg-sand">
                  {item.image && <SafeImage src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />}
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-4">
                    <div>
                      <Link href={`/product/${item.slug}`} className="font-medium hover:text-accent">
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs uppercase tracking-wider text-ink-muted">
                        {item.size} · {item.color}
                      </p>
                    </div>
                    <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex items-center border border-sand">
                      <button onClick={() => handleQty(item.key, item.quantity - 1)} className="px-3 py-1.5 hover:text-accent" aria-label="Decrease">−</button>
                      <span className="min-w-10 text-center text-sm">{item.quantity}</span>
                      <button onClick={() => handleQty(item.key, item.quantity + 1)} className="px-3 py-1.5 hover:text-accent" aria-label="Increase">+</button>
                    </div>
                    <button
                      onClick={() => removeItem(item.key)}
                      className="text-xs uppercase tracking-widest text-ink-muted hover:text-accent"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/shop" className="mt-6 inline-block text-xs uppercase tracking-widest hover:text-accent">
            ← Continue shopping
          </Link>
        </div>

        {/* summary */}
        <aside className="h-fit border border-sand bg-white p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-semibold">Order Summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Shipping</dt>
              <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
            </div>
            {subtotal < FREE_SHIPPING_THRESHOLD && (
              <p className="text-xs text-ink-muted">
                Spend {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.
              </p>
            )}
          </dl>
          <div className="mt-5 flex justify-between border-t border-sand pt-4">
            <span className="uppercase tracking-widest">Total</span>
            <span className="font-display text-xl font-semibold">{formatPrice(total)}</span>
          </div>
          <Link href="/checkout" className="btn-primary mt-6 w-full">
            Proceed to checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
