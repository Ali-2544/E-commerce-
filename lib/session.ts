import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { HttpError } from './api';
import type { Role } from '@prisma/client';

export interface SessionUser {
  id: string;
  role: Role;
  name?: string | null;
  email?: string | null;
}

// Returns the current session user, or null when unauthenticated.
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return {
    id: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
  };
}

// Throws 401 when unauthenticated; use inside API routes that require login.
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new HttpError('You must be signed in', 401, 'UNAUTHENTICATED');
  }
  return user;
}

// Throws 401/403 unless the caller is an authenticated ADMIN.
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== 'ADMIN') {
    throw new HttpError('Admin access required', 403, 'FORBIDDEN');
  }
  return user;
}
