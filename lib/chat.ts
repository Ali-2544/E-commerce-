import { prisma } from './prisma';
import { serializeConversation } from './utils';
import type { ConversationDTO } from './types';

// Load a conversation with its messages and a proper customer display name
// (the registered user's name when linked, otherwise the guest name).
export async function loadConversation(id: string): Promise<ConversationDTO | null> {
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: { messages: true, user: { select: { name: true } } },
  });
  if (!conversation) return null;

  const unreadFromCustomer = conversation.messages.filter(
    (m) => m.sender === 'CUSTOMER' && !m.readByAdmin,
  ).length;

  return serializeConversation(conversation, {
    displayName: conversation.user?.name ?? conversation.guestName ?? 'Guest',
    unreadFromCustomer,
  });
}

// Mark every ADMIN message in a conversation as seen by the customer.
export async function markAdminMessagesRead(conversationId: string): Promise<void> {
  await prisma.chatMessage.updateMany({
    where: { conversationId, sender: 'ADMIN', readByCustomer: false },
    data: { readByCustomer: true },
  });
}

// Mark every CUSTOMER message in a conversation as seen by the admin.
export async function markCustomerMessagesRead(conversationId: string): Promise<void> {
  await prisma.chatMessage.updateMany({
    where: { conversationId, sender: 'CUSTOMER', readByAdmin: false },
    data: { readByAdmin: true },
  });
}
