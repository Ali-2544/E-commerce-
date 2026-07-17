import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { profileSchema } from '@/lib/validations';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { serializeProfile } from '@/lib/utils';

// GET /api/account/profile — the signed-in user's profile + default address.
export async function GET() {
  try {
    const session = await requireUser();
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    if (!user) return errorResponse('Account not found', 404, 'NOT_FOUND');
    return jsonResponse({ profile: serializeProfile(user) });
  } catch (err) {
    return handleApiError(err);
  }
}

// PATCH /api/account/profile — update name and default shipping address.
// Email and role are deliberately NOT editable here: changing an email is an
// identity change that needs verification, and role must never be self-assigned.
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireUser();
    const input = profileSchema.parse(await req.json());

    // Treat blank strings as "cleared" so the DB holds null rather than ''.
    const blankToNull = (v: string | null | undefined) =>
      v == null || v === '' ? null : v;

    const user = await prisma.user.update({
      where: { id: session.id },
      data: {
        name: input.name,
        phone: blankToNull(input.phone),
        address: blankToNull(input.address),
        city: blankToNull(input.city),
        state: blankToNull(input.state),
        zip: blankToNull(input.zip),
        country: blankToNull(input.country),
      },
    });

    return jsonResponse({ profile: serializeProfile(user) });
  } catch (err) {
    return handleApiError(err);
  }
}

// Reads the session cookie; always per-request.
export const dynamic = 'force-dynamic';
