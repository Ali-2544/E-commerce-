'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-4 font-display text-5xl font-bold sm:text-6xl">An unexpected error</h1>
      <p className="mt-5 max-w-md text-sm text-ink-soft">
        We hit a snag rendering this page. You can try again, or head back to safer ground.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={reset} className="btn-primary">Try again</button>
        <a href="/" className="btn-outline">Back to home</a>
      </div>
    </div>
  );
}
