import { NextRequest } from 'next/server';
import type { Prisma, MessageStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { handleApiError, jsonResponse } from '@/lib/api';
import { serializeMessage } from '@/lib/utils';

const STATUSES: MessageStatus[] = ['UNREAD', 'READ', 'REPLIED'];

// GET /api/admin/messages?status=UNREAD — contact inbox.
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const statusParam = req.nextUrl.searchParams.get('status');
    const where: Prisma.MessageWhereInput = {};
    if (statusParam && STATUSES.includes(statusParam as MessageStatus)) {
      where.status = statusParam as MessageStatus;
    }

    const messages = await prisma.message.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    const unreadCount = await prisma.message.count({ where: { status: 'UNREAD' } });

    return jsonResponse({ messages: messages.map(serializeMessage), unreadCount });
  } catch (err) {
    return handleApiError(err);
  }
}

// Depends on the request (session cookie / query params) and live DB state.
export const dynamic = 'force-dynamic';
