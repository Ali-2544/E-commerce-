'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/lib/store/cart';
import { useToast } from '@/lib/store/toast';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { shippingSchema } from '@/lib/validations';
import { formatPrice } from '@/lib/utils';
import { computeShipping } from '@/lib/constants';
import type { OrderDTO, ProfileDTO } from '@/lib/types';
import { EmptyState } from '@/components/ui/EmptyState';

type PaymentMethod = 'COD' | 'CARD';

const EMPTY_SHIPPING = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  country: '',
};

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const items = useCart((s) => s.items);
  const hydrated = useCart((s) => s.hydrated);
  const subtotal = useCart((s) => s.subtotal());
  const clearLocal = useCart((s) => s.clearLocal);
  const showToast = useToast((s) => s.show);

  const [shipping, setShipping] = useState(EMPTY_SHIPPING);
  const [payment, setPayment] = useState<PaymentMethod>('COD');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);

  // Signed-in shoppers get their saved profile address filled in automatically,
  // so a returning customer never retypes it. Any field they've already touched
  // is preserved (`s.x ||`), so this can't clobber in-progress input.
  useEffect(() => {
    if (status !== 'authenticated') return;
    let active = true;

    apiFetch<{ profile: ProfileDTO }>('/api/account/profile')
      .then(({ profile }) => {
        if (!active) return;
        setShipping((s) => ({
          name: s.name || profile.name || '',
          email: s.email || profile.email || '',
          phone: s.phone || profile.phone || '',
          address: s.address || profile.address || '',
          city: s.city || profile.city || '',
          state: s.state || profile.state || '',
          zip: s.zip || profile.zip || '',
          country: s.country || profile.country || '',
        }));
        setPrefilled(!!profile.address);
      })
      .catch(() => {
        // Profile fetch is a convenience; fall back to the session basics.
        if (!active) return;
        setShipping((s) => ({
          ...s,
          name: s.name || session?.user?.name || '',
          email: s.email || session?.user?.email || '',
        }));
      });

    return () => {
      active = false;
    };
  }, [status, session]);

  const shippingCost = computeShipping(subtotal);
  const total = subtotal + shippingCost;

  const setField = (key: keyof typeof EMPTY_SHIPPING, value: string) => {
    setShipping((s) => ({ ...s, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = shippingSchema.safeParse(shipping);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      showToast('Please check the highlighted fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: OrderDTO }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
          shipping: parsed.data,
          paymentMethod: payment,
        }),
      });

      // Persist the address for next time. Deliberately after the order and in
      // its own try/catch: a profile-save hiccup must never fail a paid order.
      if (status === 'authenticated' && saveAddress) {
        try {
          await apiFetch('/api/account/profile', {
            method: 'PATCH',
            body: JSON.stringify({
              name: parsed.data.name,
              phone: parsed.data.phone,
              address: parsed.data.address,
              city: parsed.data.city,
              state: parsed.data.state,
              zip: parsed.data.zip,
              country: parsed.data.country,
            }),
          });
        } catch {
          /* non-critical */
        }
      }

      clearLocal();
      try {
        sessionStorage.setItem('atelier-last-order', JSON.stringify(res.order));
      } catch {
        /* sessionStorage may be unavailable; the page falls back to the API. */
      }
      router.push(`/order/${res.order.id}?placed=1`);
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiClientError) {
        showToast(err.message, 'error');
      } else {
        showToast('Could not place your order. Please try again.', 'error');
      }
    }
  };

  if (!hydrated) {
    return (
      <div className="container-x py-20">
        <div className="skeleton h-96 w-full" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <h1 className="mb-8 font-display text-4xl font-bold">Checkout</h1>
        <EmptyState
          title="Your bag is empty"
          description="Add some pieces before checking out."
          action={{ label: 'Browse the collection', href: '/shop' }}
        />
      </div>
    );
  }

  return (
    <div className="container-x py-14">
      <h1 className="mb-10 font-display text-4xl font-bold">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          {/* guest prompt */}
          {status === 'unauthenticated' && (
            <div className="flex flex-wrap items-center justify-between gap-3 border border-sand bg-white px-5 py-4">
              <p className="text-sm text-ink-soft">
                Have an account? Sign in to use your saved address.
              </p>
              <Link
                href="/login?callbackUrl=/checkout"
                className="text-xs uppercase tracking-widest text-accent hover:underline"
              >
                Sign in →
              </Link>
            </div>
          )}

          {/* shipping */}
          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold">Shipping Details</h2>
              {prefilled && (
                <span className="text-xs text-ink-muted">
                  Using your saved address ·{' '}
                  <Link href="/account/profile" className="text-accent hover:underline">
                    Manage
                  </Link>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Full name" value={shipping.name} onChange={(v) => setField('name', v)} error={errors.name} className="sm:col-span-2" />
              <Field label="Email" type="email" value={shipping.email} onChange={(v) => setField('email', v)} error={errors.email} />
              <Field label="Phone" value={shipping.phone} onChange={(v) => setField('phone', v)} error={errors.phone} />
              <Field label="Address" value={shipping.address} onChange={(v) => setField('address', v)} error={errors.address} className="sm:col-span-2" />
              <Field label="City" value={shipping.city} onChange={(v) => setField('city', v)} error={errors.city} />
              <Field label="State / Region" value={shipping.state} onChange={(v) => setField('state', v)} error={errors.state} />
              <Field label="ZIP / Postal code" value={shipping.zip} onChange={(v) => setField('zip', v)} error={errors.zip} />
              <Field label="Country" value={shipping.country} onChange={(v) => setField('country', v)} error={errors.country} />
            </div>

            {status === 'authenticated' && (
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                />
                Save this address to my profile for next time
              </label>
            )}
          </section>

          {/* payment */}
          <section>
            <h2 className="mb-5 font-display text-xl font-semibold">Payment</h2>
            <div className="space-y-3">
              <PaymentOption
                label="Cash on Delivery"
                description="Pay in cash when your order arrives."
                checked={payment === 'COD'}
                onChange={() => setPayment('COD')}
              />
              <PaymentOption
                label="Credit / Debit Card"
                description="Visa, Mastercard, Amex."
                checked={payment === 'CARD'}
                onChange={() => setPayment('CARD')}
              />
            </div>

            {payment === 'CARD' && (
              <div className="mt-4 space-y-4 border border-sand bg-white p-5">
                {/*
                  MOCK PAYMENT UI ONLY — no card data is transmitted or stored.
                  Real processing (e.g. Stripe PaymentIntents) should be added on
                  the server in POST /api/orders before the order is created.
                */}
                <p className="text-xs text-ink-muted">
                  Demo only — no real payment is processed. Use any values.
                </p>
                <div>
                  <label className="field-label">Card number</label>
                  <input className="field" placeholder="4242 4242 4242 4242" inputMode="numeric" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="field-label">Expiry</label>
                    <input className="field" placeholder="MM / YY" />
                  </div>
                  <div>
                    <label className="field-label">CVC</label>
                    <input className="field" placeholder="123" inputMode="numeric" />
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* summary */}
        <aside className="h-fit border border-sand bg-white p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-semibold">Your Order</h2>
          <ul className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.key} className="flex justify-between gap-3 text-sm">
                <span className="flex-1">
                  {item.name}
                  <span className="block text-xs uppercase tracking-wider text-ink-muted">
                    {item.size} · {item.color} · ×{item.quantity}
                  </span>
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-sand pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Shipping</dt>
              <dd>{shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between border-t border-sand pt-4">
            <span className="uppercase tracking-widest">Total</span>
            <span className="font-display text-xl font-semibold">{formatPrice(total)}</span>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full">
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
          <Link href="/cart" className="btn-ghost mt-1 w-full">
            Back to bag
          </Link>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  type = 'text',
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="field-label">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field"
        aria-invalid={!!error}
      />
      {error && <p className="mt-1 text-xs text-accent">{error}</p>}
    </div>
  );
}

function PaymentOption({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
        checked ? 'border-ink bg-sand/40' : 'border-sand hover:border-ink/40'
      }`}
    >
      <input type="radio" name="payment" checked={checked} onChange={onChange} className="mt-1" />
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-ink-muted">{description}</span>
      </span>
    </label>
  );
}
