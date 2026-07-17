'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { apiFetch } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';
import { formatPrice, formatDate, orderNumber } from '@/lib/utils';
import type { OrderDTO, OrderStatus } from '@/lib/types';
import { AdminHeader } from './AdminHeader';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';

const TABS: Array<{ value: 'ALL' | OrderStatus; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function OrdersClient() {
  const params = useSearchParams();
  const showToast = useToast((s) => s.show);
  const initial = (params.get('status') as OrderStatus | null) ?? 'ALL';

  const [tab, setTab] = useState<'ALL' | OrderStatus>(initial);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = tab === 'ALL' ? '/api/admin/orders' : `/api/admin/orders?status=${tab}`;
    apiFetch<{ orders: OrderDTO[] }>(url)
      .then((res) => setOrders(res.orders))
      .catch(() => showToast('Failed to load orders', 'error'))
      .finally(() => setLoading(false));
  }, [tab, showToast]);

  return (
    <div className="p-6 lg:p-10">
      <AdminHeader title="Orders" description={`${orders.length} ${tab === 'ALL' ? 'total' : tab.toLowerCase()}`} />

      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-sand">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`whitespace-nowrap px-4 py-2.5 text-xs uppercase tracking-widest transition-colors ${
              tab === t.value ? 'border-b-2 border-ink text-ink' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto border border-sand bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-sand text-left text-xs uppercase tracking-widest text-ink-muted">
              <th className="px-5 py-3 font-medium">Order</th>
              <th className="px-3 py-3 font-medium">Customer</th>
              <th className="px-3 py-3 font-medium">Date</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-sand/60"><td colSpan={5} className="px-5 py-4"><div className="skeleton h-5 w-full" /></td></tr>
              ))
            ) : orders.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-ink-muted">No orders here.</td></tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="border-b border-sand/60 last:border-none hover:bg-sand/20">
                  <td className="px-5 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium hover:text-accent">
                      {orderNumber(o.id)}
                    </Link>
                    <div className="text-xs text-ink-muted">{o.items.length} items</div>
                  </td>
                  <td className="px-3 py-3">
                    <div>{o.shippingName}</div>
                    <div className="text-xs text-ink-muted">{o.shippingEmail}</div>
                  </td>
                  <td className="px-3 py-3 text-ink-muted">{formatDate(o.createdAt)}</td>
                  <td className="px-3 py-3"><OrderStatusBadge status={o.status} /></td>
                  <td className="px-5 py-3 text-right font-medium">{formatPrice(o.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
