'use client';

import { useToast } from '@/lib/store/toast';
import { cn } from '@/lib/utils';

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={cn(
            'pointer-events-auto flex w-full max-w-sm items-center gap-3 border px-4 py-3 text-sm shadow-lg animate-fade-in',
            t.variant === 'success' && 'border-ink bg-ink text-bone',
            t.variant === 'error' && 'border-accent bg-accent text-white',
            t.variant === 'info' && 'border-sand bg-white text-ink',
          )}
        >
          <span aria-hidden className="text-base leading-none">
            {t.variant === 'success' ? '✓' : t.variant === 'error' ? '!' : 'i'}
          </span>
          <span className="flex-1 text-left">{t.message}</span>
        </button>
      ))}
    </div>
  );
}
