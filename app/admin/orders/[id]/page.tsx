import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { serializeOrder } from '@/lib/utils';
import { OrderDetailClient } from '@/components/admin/OrderDetailClient';

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true },
  });
  if (!order) notFound();

  return <OrderDetailClient initialOrder={serializeOrder(order)} />;
}
