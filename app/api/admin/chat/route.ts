import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { handleApiError, jsonResponse } from '@/lib/api';
import { serializeConversation } from '@/lib/utils';

// GET /api/admin/chat — every conversation, newest activity first, each with a
// preview and an unread-from-customer count for the inbox list.
export async function GET() {
  try {
    await requireAdmin();

    const conversations = await prisma.conversation.findMany({
      include: { messages: true, user: { select: { name: true } } },
      orderBy: { lastMessageAt: 'desc' },
    });

    const list = conversations.map((c) =>
      serializeConversation(c, {
        displayName: c.user?.name ?? c.guestName ?? 'Guest',
        unreadFromCustomer: c.messages.filter((m) => m.sender === 'CUSTOMER' && !m.readByAdmin).length,
      }),
    );

    const totalUnread = list.reduce((n, c) => n + (c.unreadFromCustomer ?? 0), 0);

    return jsonResponse({ conversations: list, totalUnread });
  } catch (err) {
    return handleApiError(err);
  }
}

export const dynamic = 'force-dynamic';
