import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

// Consistent JSON error shape across every API route:
//   { error: { message: string, code: string, details?: unknown } }
export interface ApiError {
  error: {
    message: string;
    code: string;
    details?: unknown;
  };
}

export function errorResponse(
  message: string,
  status: number,
  code = 'ERROR',
  details?: unknown,
): NextResponse<ApiError> {
  return NextResponse.json({ error: { message, code, details } }, { status });
}

export function jsonResponse<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, { status });
}

// Next.js signals control flow (dynamic rendering, redirect, notFound) by
// throwing tagged errors. These must propagate — swallowing them would make a
// dynamic route look static and get incorrectly cached.
function isNextControlFlowError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const e = err as { digest?: unknown; name?: unknown };
  if (e.name === 'DynamicServerError') return true;
  return (
    typeof e.digest === 'string' &&
    (e.digest.startsWith('DYNAMIC_SERVER_USAGE') ||
      e.digest.startsWith('NEXT_REDIRECT') ||
      e.digest === 'NEXT_NOT_FOUND')
  );
}

// Central handler that maps common failure modes to the standard error shape.
export function handleApiError(err: unknown): NextResponse<ApiError> {
  if (isNextControlFlowError(err)) throw err;

  if (err instanceof ZodError) {
    return errorResponse('Validation failed', 422, 'VALIDATION_ERROR', err.flatten());
  }
  if (err instanceof HttpError) {
    return errorResponse(err.message, err.status, err.code);
  }
  console.error('Unhandled API error:', err);
  return errorResponse('Something went wrong', 500, 'INTERNAL_ERROR');
}

// Throwable error carrying an HTTP status, for use inside route handlers.
export class HttpError extends Error {
  status: number;
  code: string;
  constructor(message: string, status: number, code = 'ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}
