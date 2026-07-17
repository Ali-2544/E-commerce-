import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 font-display text-6xl font-bold sm:text-7xl">Page not found</h1>
      <p className="mt-5 max-w-md text-sm text-ink-soft">
        The page you&apos;re looking for has moved or never existed. Let&apos;s get you back to the good stuff.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Back to home</Link>
        <Link href="/shop" className="btn-outline">Shop the collection</Link>
      </div>
    </div>
  );
}
