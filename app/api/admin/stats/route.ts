import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { handleApiError, jsonResponse } from '@/lib/api';
import { serializeProduct, serializeOrder } from '@/lib/utils';
import { LOW_STOCK_THRESHOLD } from '@/lib/constants';
import type { AdminStats } from '@/lib/types';

// GET /api/admin/stats — dashboard metrics.
export async function GET() {
  try {
    await requireAdmin();

    const [
      revenueAgg,
      totalOrders,
      pendingOrders,
      unreadMessages,
      unreadChats,
      totalProducts,
      lowStock,
      recentOrders,
    ] =
      await Promise.all([
        // Revenue counts only fulfilled/active orders (exclude cancelled).
        prisma.order.aggregate({
          _sum: { total: true },
          where: { status: { not: 'CANCELLED' } },
        }),
        prisma.order.count(),
        prisma.order.count({ where: { status: 'PENDING' } }),
        prisma.message.count({ where: { status: 'UNREAD' } }),
        // Conversations with at least one unread customer message.
        prisma.conversation.count({
          where: { messages: { some: { sender: 'CUSTOMER', readByAdmin: false } } },
        }),
        prisma.product.count(),
        prisma.product.findMany({
          where: { stock: { lte: LOW_STOCK_THRESHOLD } },
          include: { category: true },
          orderBy: { stock: 'asc' },
          take: 10,
        }),
        prisma.order.findMany({
          include: { items: true },
          orderBy: { createdAt: 'desc' },
          take: 8,
        }),
      ]);

    const stats: AdminStats = {
      totalRevenue: revenueAgg._sum.total ? Number(revenueAgg._sum.total) : 0,
      totalOrders,
      pendingOrders,
      unreadMessages,
      unreadChats,
      totalProducts,
      lowStockProducts: lowStock.map(serializeProduct),
      recentOrders: recentOrders.map(serializeOrder),
    };

    return jsonResponse(stats);
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
