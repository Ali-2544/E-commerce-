import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { getUserOrders } from '@/lib/data';
import { formatPrice, formatDate, orderNumber } from '@/lib/utils';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';

export default async function AccountOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?callbackUrl=/account/orders');

  const orders = await getUserOrders(user.id);

  return (
    <div>
      <h2 className="mb-6 font-display text-2xl font-semibold">Order History</h2>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="When you place an order, it will appear here."
          action={{ label: 'Start shopping', href: '/shop' }}
        />
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <article key={order.id} className="border border-sand bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand px-5 py-4">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
                  <div>
                    <span className="text-ink-muted">Order </span>
                    <span className="font-medium">{orderNumber(order.id)}</span>
                  </div>
                  <div className="text-ink-muted">{formatDate(order.createdAt)}</div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="text-sm font-medium">{formatPrice(order.total)}</div>
              </div>

              <ul className="divide-y divide-sand">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 px-5 py-4">
                    <div className="flex h-12 w-10 shrink-0 items-center justify-center bg-sand text-[10px] text-ink-muted">
                      {item.quantity}×
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs uppercase tracking-wider text-ink-muted">
                        {item.size} · {item.color}
                      </p>
                    </div>
                    <p className="text-sm">{formatPrice(item.price * item.quantity)}</p>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-sand px-5 py-3 text-sm">
                <Link
                  href={`/order/${order.id}`}
                  className="text-xs uppercase tracking-widest text-accent hover:underline"
                >
                  View details →
                </Link>
                <span className="text-ink-muted">
                  Ships to {order.shippingCity}, {order.shippingCountry}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
