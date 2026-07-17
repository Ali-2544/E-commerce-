import { NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { messagePatchSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeMessage } from '@/lib/utils';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin();
    const message = await prisma.message.findUnique({ where: { id: params.id } });
    if (!message) return errorResponse('Message not found', 404, 'NOT_FOUND');
    return jsonResponse({ message: serializeMessage(message) });
  } catch (err) {
    return handleApiError(err);
  }
}

// PATCH /api/admin/messages/[id] — mark read, or store a reply (marks REPLIED).
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin();
    const input = messagePatchSchema.parse(await req.json());

    const existing = await prisma.message.findUnique({ where: { id: params.id } });
    if (!existing) return errorResponse('Message not found', 404, 'NOT_FOUND');

    const data: Prisma.MessageUpdateInput = {};
    if (input.reply !== undefined) {
      data.reply = input.reply;
      data.status = 'REPLIED';
    } else if (input.status !== undefined) {
      data.status = input.status;
    }

    const message = await prisma.message.update({ where: { id: params.id }, data });
    return jsonResponse({ message: serializeMessage(message) });
  } catch (err) {
    return handleApiError(err);
  }
}
