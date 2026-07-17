'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') || '/account';
  const showToast = useToast((s) => s.show);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        await apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password }),
        });
      }

      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError('Invalid email or password');
        setLoading(false);
        return;
      }

      showToast(isRegister ? 'Welcome to Atelier' : 'Signed in', 'success');
      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-5 py-16">
      <div className="text-center">
        <p className="eyebrow">{isRegister ? 'Join Atelier' : 'Welcome back'}</p>
        <h1 className="mt-2 font-display text-4xl font-bold">
          {isRegister ? 'Create account' : 'Sign in'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 space-y-4">
        {isRegister && (
          <div>
            <label className="field-label" htmlFor="name">Full name</label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
              autoComplete="name"
            />
          </div>
        )}
        <div>
          <label className="field-label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            autoComplete="email"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={isRegister ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
          {isRegister && <p className="mt-1 text-xs text-ink-muted">At least 8 characters.</p>}
        </div>

        {error && <p className="text-sm text-accent">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        {isRegister ? (
          <>
            Already have an account?{' '}
            <Link href="/login" className="text-ink underline hover:text-accent">Sign in</Link>
          </>
        ) : (
          <>
            New to Atelier?{' '}
            <Link href="/register" className="text-ink underline hover:text-accent">Create an account</Link>
          </>
        )}
      </p>
    </div>
  );
}
