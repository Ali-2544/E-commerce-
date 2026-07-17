import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { messageSchema } from '@/lib/validations';
import { handleApiError, jsonResponse } from '@/lib/api';

// POST /api/messages — public contact form submission.
export async function POST(req: NextRequest) {
  try {
    const input = messageSchema.parse(await req.json());
    await prisma.message.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        subject: input.subject,
        body: input.body,
        status: 'UNREAD',
      },
    });
    return jsonResponse({ ok: true }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
