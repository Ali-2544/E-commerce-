import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { orderStatusSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeOrder } from '@/lib/utils';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin();
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { items: true },
    });
    if (!order) return errorResponse('Order not found', 404, 'NOT_FOUND');
    return jsonResponse({ order: serializeOrder(order) });
  } catch (err) {
    return handleApiError(err);
  }
}

// PATCH /api/admin/orders/[id] — update order status.
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin();
    const { status } = orderStatusSchema.parse(await req.json());

    const existing = await prisma.order.findUnique({ where: { id: params.id } });
    if (!existing) return errorResponse('Order not found', 404, 'NOT_FOUND');

    const order = await prisma.order.update({
      where: { id: params.id },
      data: { status },
      include: { items: true },
    });
    return jsonResponse({ order: serializeOrder(order) });
  } catch (err) {
    return handleApiError(err);
  }
}
