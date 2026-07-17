import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeOrder } from '@/lib/utils';

// GET /api/orders/[id] — a single order. Logged-in users may only read their own.
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { items: true },
    });
    if (!order) return errorResponse('Order not found', 404, 'NOT_FOUND');

    const user = await getCurrentUser();
    // A registered order can only be read by its owner (or an admin).
    if (order.userId && (!user || (user.id !== order.userId && user.role !== 'ADMIN'))) {
      return errorResponse('Order not found', 404, 'NOT_FOUND');
    }

    return jsonResponse({ order: serializeOrder(order) });
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
