import { NextRequest } from 'next/server';
import type { Prisma, OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { handleApiError, jsonResponse } from '@/lib/api';
import { serializeOrder } from '@/lib/utils';

const STATUSES: OrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

// GET /api/admin/orders?status=PENDING — all orders, optionally filtered.
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const statusParam = req.nextUrl.searchParams.get('status');
    const where: Prisma.OrderWhereInput = {};
    if (statusParam && STATUSES.includes(statusParam as OrderStatus)) {
      where.status = statusParam as OrderStatus;
    }

    const orders = await prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    return jsonResponse({ orders: orders.map(serializeOrder) });
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
