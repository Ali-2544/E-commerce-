import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { getUserOrders, getProfile } from '@/lib/data';
import { formatPrice, formatDate, orderNumber } from '@/lib/utils';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { AddressCard } from '@/components/account/AddressCard';

export default async function AccountOverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?callbackUrl=/account');

  const [orders, profile] = await Promise.all([getUserOrders(user.id), getProfile(user.id)]);
  const recent = orders.slice(0, 3);

  const spend = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-10">
      {/* quick stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {[
          { label: 'Orders', value: String(orders.length) },
          { label: 'Total spend', value: formatPrice(spend) },
          { label: 'Member since', value: profile ? formatDate(profile.createdAt) : '—' },
        ].map((s) => (
          <div key={s.label} className="border border-sand bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-ink-muted">{s.label}</p>
            <p className="mt-2 font-display text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* saved address */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold">Default shipping address</h2>
          <Link href="/account/profile" className="text-xs uppercase tracking-widest hover:text-accent">
            {profile?.address ? 'Edit' : 'Add address'} →
          </Link>
        </div>
        <AddressCard profile={profile} />
      </section>

      {/* recent orders */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold">Recent orders</h2>
          {orders.length > 3 && (
            <Link href="/account/orders" className="text-xs uppercase tracking-widest hover:text-accent">
              View all →
            </Link>
          )}
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="When you place an order, it will appear here."
            action={{ label: 'Start shopping', href: '/shop' }}
          />
        ) : (
          <ul className="divide-y divide-sand border border-sand bg-white">
            {recent.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                  <Link href={`/order/${order.id}`} className="font-medium hover:text-accent">
                    {orderNumber(order.id)}
                  </Link>
                  <span className="text-ink-muted">{formatDate(order.createdAt)}</span>
                  <span className="text-ink-muted">
                    {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <span className="text-sm font-medium">{formatPrice(order.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
