import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { chatPostSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { loadConversation, markAdminMessagesRead } from '@/lib/chat';

// GET /api/chat?conversationId=… — the current conversation + messages.
// Logged-in users get their own open thread (the id is ignored / validated
// against their ownership). Guests pass the conversation's unguessable id,
// which is the only thing gating access — the same model as guest orders.
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const id = req.nextUrl.searchParams.get('conversationId') ?? undefined;

    if (user) {
      const convo = await prisma.conversation.findFirst({
        where: { userId: user.id },
        orderBy: { lastMessageAt: 'desc' },
        select: { id: true },
      });
      if (!convo) return jsonResponse({ conversation: null });
      await markAdminMessagesRead(convo.id);
      return jsonResponse({ conversation: await loadConversation(convo.id) });
    }

    // Guest
    if (!id) return jsonResponse({ conversation: null });
    const convo = await prisma.conversation.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    // A guest may only read a guest conversation (never a registered user's).
    if (!convo || convo.userId) return jsonResponse({ conversation: null });

    await markAdminMessagesRead(id);
    return jsonResponse({ conversation: await loadConversation(id) });
  } catch (err) {
    return handleApiError(err);
  }
}

// POST /api/chat — send a message, creating the conversation on first contact.
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const input = chatPostSchema.parse(await req.json());

    let conversationId: string;

    if (user) {
      // Reuse the user's existing thread, or open one.
      const existing = await prisma.conversation.findFirst({
        where: { userId: user.id },
        orderBy: { lastMessageAt: 'desc' },
        select: { id: true },
      });
      conversationId =
        existing?.id ??
        (
          await prisma.conversation.create({
            data: { userId: user.id, status: 'OPEN' },
            select: { id: true },
          })
        ).id;
    } else {
      // Guests must identify themselves (the widget keeps name/email locally
      // and resends them, so this is always satisfied after the intro form).
      if (!input.name || !input.email) {
        return errorResponse('Please provide your name and email to start a chat', 422, 'IDENTITY_REQUIRED');
      }

      let valid: { id: string } | null = null;
      if (input.conversationId) {
        const found = await prisma.conversation.findUnique({
          where: { id: input.conversationId },
          select: { id: true, userId: true },
        });
        // Only continue if it's a guest conversation.
        if (found && !found.userId) valid = { id: found.id };
      }

      conversationId =
        valid?.id ??
        (
          await prisma.conversation.create({
            data: {
              guestName: input.name,
              guestEmail: input.email.toLowerCase(),
              status: 'OPEN',
            },
            select: { id: true },
          })
        ).id;
    }

    // Append the customer's message and bump the thread. Reopen a closed thread
    // automatically when the customer writes again.
    await prisma.$transaction([
      prisma.chatMessage.create({
        data: {
          conversationId,
          sender: 'CUSTOMER',
          body: input.body,
          readByCustomer: true,
        },
      }),
      prisma.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date(), status: 'OPEN' },
      }),
    ]);

    return jsonResponse({ conversation: await loadConversation(conversationId) }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

// Session- and body-dependent; never cache.
export const dynamic = 'force-dynamic';
