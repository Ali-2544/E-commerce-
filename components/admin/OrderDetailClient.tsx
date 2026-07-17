'use client';

import Link from 'next/link';
import { useState } from 'react';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';
import { formatPrice, formatDate, orderNumber } from '@/lib/utils';
import type { OrderDTO, OrderStatus } from '@/lib/types';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { AdminHeader } from './AdminHeader';

const STATUSES: OrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export function OrderDetailClient({ initialOrder }: { initialOrder: OrderDTO }) {
  const showToast = useToast((s) => s.show);
  const [order, setOrder] = useState(initialOrder);
  const [saving, setSaving] = useState(false);

  const updateStatus = async (status: OrderStatus) => {
    if (status === order.status) return;
    setSaving(true);
    try {
      const res = await apiFetch<{ order: OrderDTO }>(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrder(res.order);
      showToast('Order status updated', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to update', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 lg:p-10">
      <Link href="/admin/orders" className="mb-4 inline-block text-xs uppercase tracking-widest text-ink-muted hover:text-accent">
        ← All orders
      </Link>
      <AdminHeader title={orderNumber(order.id)} description={`Placed ${formatDate(order.createdAt)}`}>
        <OrderStatusBadge status={order.status} />
      </AdminHeader>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* items */}
        <section className="border border-sand bg-white">
          <h2 className="border-b border-sand px-5 py-4 font-display text-lg font-semibold">Items</h2>
          <ul className="divide-y divide-sand">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-4">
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
          <dl className="space-y-2 border-t border-sand px-5 py-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-muted">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-muted">Shipping</dt><dd>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</dd></div>
            <div className="flex justify-between border-t border-sand pt-2 font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </section>

        {/* sidebar */}
        <div className="space-y-6">
          <section className="border border-sand bg-white p-5">
            <h2 className="font-display text-lg font-semibold">Update status</h2>
            <select
              value={order.status}
              disabled={saving}
              onChange={(e) => updateStatus(e.target.value as OrderStatus)}
              className="field mt-3"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
              ))}
            </select>
          </section>

          <section className="border border-sand bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Customer</h2>
            <p className="mt-3 text-sm font-medium">{order.shippingName}</p>
            <p className="text-sm text-ink-muted">{order.shippingEmail}</p>
            <p className="text-sm text-ink-muted">{order.shippingPhone}</p>
            <p className="mt-2 text-xs uppercase tracking-widest text-ink-muted">
              {order.userId ? 'Registered customer' : 'Guest checkout'}
            </p>
          </section>

          <section className="border border-sand bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Shipping address</h2>
            <address className="mt-3 not-italic text-sm leading-relaxed">
              {order.shippingAddress}<br />
              {order.shippingCity}, {order.shippingState} {order.shippingZip}<br />
              {order.shippingCountry}
            </address>
          </section>

          <section className="border border-sand bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Payment</h2>
            <p className="mt-3 text-sm">{order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Card (mock)'}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
