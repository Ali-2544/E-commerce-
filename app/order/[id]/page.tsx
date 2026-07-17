import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { getOrderForViewer } from '@/lib/data';
import { formatPrice, formatDate, orderNumber } from '@/lib/utils';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';

export const metadata: Metadata = {
  title: 'Order Confirmation',
  robots: { index: false },
};

interface Props {
  params: { id: string };
  searchParams: { placed?: string };
}

export default async function OrderPage({ params, searchParams }: Props) {
  const viewer = await getCurrentUser();
  const order = await getOrderForViewer(params.id, viewer);
  if (!order) notFound();

  const justPlaced = searchParams.placed === '1';

  return (
    <div className="container-x max-w-3xl py-16">
      {justPlaced && (
        <div className="mb-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ink text-2xl text-bone">
            ✓
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold">Thank you for your order</h1>
          <p className="mt-3 text-sm text-ink-soft">
            We&apos;ve received your order and sent a confirmation to {order.shippingEmail}.
          </p>
        </div>
      )}

      <div className="border border-sand bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink-muted">Order number</p>
            <p className="font-display text-xl font-semibold">{orderNumber(order.id)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-widest text-ink-muted">Placed</p>
            <p className="text-sm">{formatDate(order.createdAt)}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <ul className="divide-y divide-sand">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 px-6 py-4">
              <div>
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs uppercase tracking-wider text-ink-muted">
                  {item.size} · {item.color} · Qty {item.quantity}
                </p>
              </div>
              <p className="text-sm">{formatPrice(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-sand px-6 py-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-muted">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Shipping</dt>
            <dd>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</dd>
          </div>
          <div className="flex justify-between border-t border-sand pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
          <div className="flex justify-between pt-1 text-xs text-ink-muted">
            <dt>Payment</dt>
            <dd>{order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Card'}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="border border-sand bg-white p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Shipping to</h2>
          <address className="mt-3 not-italic text-sm leading-relaxed">
            {order.shippingName}<br />
            {order.shippingAddress}<br />
            {order.shippingCity}, {order.shippingState} {order.shippingZip}<br />
            {order.shippingCountry}<br />
            {order.shippingPhone}
          </address>
        </div>
        <div className="flex flex-col justify-center gap-3 border border-sand bg-sand/30 p-6">
          <Link href="/shop" className="btn-primary">Continue shopping</Link>
          {viewer && <Link href="/account" className="btn-outline">View all orders</Link>}
        </div>
      </div>
    </div>
  );
}
