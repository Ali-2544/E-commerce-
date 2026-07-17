'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/fetcher';
import type { AdminStats } from '@/lib/types';
import { formatPrice, formatDate, orderNumber } from '@/lib/utils';
import { AdminHeader } from './AdminHeader';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';

export function DashboardClient() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminStats>('/api/admin/stats')
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const cards = stats
    ? [
        { label: 'Revenue', value: formatPrice(stats.totalRevenue), hint: 'Excludes cancelled' },
        { label: 'Orders', value: String(stats.totalOrders) },
        { label: 'Pending orders', value: String(stats.pendingOrders), href: '/admin/orders?status=PENDING' },
        { label: 'Unread messages', value: String(stats.unreadMessages), href: '/admin/messages' },
        { label: 'Unread chats', value: String(stats.unreadChats), href: '/admin/chat' },
      ]
    : [];

  return (
    <div className="p-6 lg:p-10">
      <AdminHeader title="Dashboard" description="An overview of your store." />

      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-28" />
          ))}
        </div>
      ) : !stats ? (
        <p className="text-sm text-accent">Failed to load stats.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {cards.map((c) => {
              const inner = (
                <div className="h-full border border-sand bg-white p-5">
                  <p className="text-xs uppercase tracking-widest text-ink-muted">{c.label}</p>
                  <p className="mt-2 font-display text-3xl font-bold">{c.value}</p>
                  {c.hint && <p className="mt-1 text-[11px] text-ink-muted">{c.hint}</p>}
                </div>
              );
              return c.href ? (
                <Link key={c.label} href={c.href} className="transition-opacity hover:opacity-80">
                  {inner}
                </Link>
              ) : (
                <div key={c.label}>{inner}</div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            {/* recent orders */}
            <section className="border border-sand bg-white">
              <div className="flex items-center justify-between border-b border-sand px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Recent Orders</h2>
                <Link href="/admin/orders" className="text-xs uppercase tracking-widest hover:text-accent">
                  View all →
                </Link>
              </div>
              {stats.recentOrders.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-ink-muted">No orders yet.</p>
              ) : (
                <table className="w-full text-sm">
                  <tbody>
                    {stats.recentOrders.map((o) => (
                      <tr key={o.id} className="border-b border-sand/60 last:border-none">
                        <td className="px-5 py-3">
                          <Link href={`/admin/orders/${o.id}`} className="font-medium hover:text-accent">
                            {orderNumber(o.id)}
                          </Link>
                          <div className="text-xs text-ink-muted">{o.shippingName}</div>
                        </td>
                        <td className="px-3 py-3 text-ink-muted">{formatDate(o.createdAt)}</td>
                        <td className="px-3 py-3"><OrderStatusBadge status={o.status} /></td>
                        <td className="px-5 py-3 text-right font-medium">{formatPrice(o.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            {/* low stock */}
            <section className="border border-sand bg-white">
              <div className="flex items-center justify-between border-b border-sand px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Low Stock</h2>
                <span className="text-xs text-ink-muted">≤ 10 units</span>
              </div>
              {stats.lowStockProducts.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-ink-muted">Everything is well stocked.</p>
              ) : (
                <ul className="divide-y divide-sand/60">
                  {stats.lowStockProducts.map((p) => (
                    <li key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                      <Link href={`/admin/products/${p.id}/edit`} className="hover:text-accent">
                        {p.name}
                      </Link>
                      <span className={p.stock === 0 ? 'font-semibold text-accent' : 'text-ink-muted'}>
                        {p.stock} left
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
