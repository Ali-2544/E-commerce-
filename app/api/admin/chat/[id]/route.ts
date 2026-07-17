import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { chatReplySchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { loadConversation, markCustomerMessagesRead } from '@/lib/chat';

// GET /api/admin/chat/[id] — full thread. Opening it marks the customer's
// messages as read by the admin.
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
    const exists = await prisma.conversation.findUnique({
      where: { id: params.id },
      select: { id: true },
    });
    if (!exists) return errorResponse('Conversation not found', 404, 'NOT_FOUND');

    await markCustomerMessagesRead(params.id);
    return jsonResponse({ conversation: await loadConversation(params.id) });
  } catch (err) {
    return handleApiError(err);
  }
}

// POST /api/admin/chat/[id] — admin sends a reply into the thread.
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
    const { body } = chatReplySchema.parse(await req.json());

    const exists = await prisma.conversation.findUnique({
      where: { id: params.id },
      select: { id: true },
    });
    if (!exists) return errorResponse('Conversation not found', 404, 'NOT_FOUND');

    await prisma.$transaction([
      prisma.chatMessage.create({
        data: { conversationId: params.id, sender: 'ADMIN', body, readByAdmin: true },
      }),
      prisma.conversation.update({
        where: { id: params.id },
        data: { lastMessageAt: new Date() },
      }),
    ]);

    return jsonResponse({ conversation: await loadConversation(params.id) });
  } catch (err) {
    return handleApiError(err);
  }
}

// PATCH /api/admin/chat/[id] — open or close a conversation.
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
    const { status } = (await req.json()) as { status?: unknown };
    if (status !== 'OPEN' && status !== 'CLOSED') {
      return errorResponse('Invalid status', 422, 'VALIDATION_ERROR');
    }

    const exists = await prisma.conversation.findUnique({
      where: { id: params.id },
      select: { id: true },
    });
    if (!exists) return errorResponse('Conversation not found', 404, 'NOT_FOUND');

    await prisma.conversation.update({ where: { id: params.id }, data: { status } });
    return jsonResponse({ conversation: await loadConversation(params.id) });
  } catch (err) {
    return handleApiError(err);
  }
}

export const dynamic = 'force-dynamic';
