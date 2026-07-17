'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useToast } from '@/lib/store/toast';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const showToast = useToast((s) => s.show);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // Newsletter capture is presentational for this project; wire to an ESP later.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email', 'error');
      return;
    }
    setEmail('');
    showToast('Thanks — you’re on the list.', 'success');
  };

  return (
    <section className="relative overflow-hidden bg-ink">
      <Image
        src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=2000&q=80"
        alt=""
        aria-hidden
        fill
        sizes="100vw"
        className="object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/80 to-ink/95" />

      <div className="container-x relative flex flex-col items-center py-24 text-center lg:py-28">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-bone/40" />
          <p className="eyebrow text-bone/70">Stay in the know</p>
          <span className="h-px w-8 bg-bone/40" />
        </div>

        <h2 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.1] text-bone sm:text-5xl">
          Early access to new arrivals
          <br className="hidden sm:block" /> and <span className="italic">private sales.</span>
        </h2>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-bone/70">
          Join our list for first looks, styling notes, and members-only offers. No noise —
          two emails a month, and you can leave any time.
        </p>

        <form onSubmit={submit} className="mt-9 flex w-full max-w-lg flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            aria-label="Email address"
            className="flex-1 border border-bone/25 bg-bone/10 px-5 py-4 text-sm text-bone placeholder:text-bone/50 focus:border-bone focus:bg-bone/15 focus:outline-none"
          />
          <button
            type="submit"
            className="btn shrink-0 bg-bone text-ink transition-transform hover:-translate-y-0.5 hover:bg-white"
          >
            Subscribe
          </button>
        </form>

        <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-bone/40">
          No spam. Unsubscribe anytime.
        </p>
      </div>
    </section>
  );
}
