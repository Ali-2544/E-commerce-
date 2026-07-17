import type { OrderStatus } from '@prisma/client';
import { cn } from '@/lib/utils';

const STYLES: Record<OrderStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-rose-100 text-rose-700',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        'inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest',
        STYLES[status],
      )}
    >
      {status.toLowerCase()}
    </span>
  );
}
