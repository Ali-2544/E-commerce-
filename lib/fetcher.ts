import type { ApiError } from './api';

export class ApiClientError extends Error {
  status: number;
  code: string;
  constructor(message: string, status: number, code: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Thin JSON fetch wrapper that surfaces the API's consistent error shape.
export async function apiFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = (body as ApiError | null)?.error;
    throw new ApiClientError(
      err?.message ?? 'Request failed',
      res.status,
      err?.code ?? 'ERROR',
    );
  }

  return body as T;
}
