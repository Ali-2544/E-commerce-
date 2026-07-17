import { Suspense } from 'react';
import { OrdersClient } from '@/components/admin/OrdersClient';

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-10"><div className="skeleton h-64 w-full" /></div>}>
      <OrdersClient />
    </Suspense>
  );
}
