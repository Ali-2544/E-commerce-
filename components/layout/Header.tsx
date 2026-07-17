'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useCart } from '@/lib/store/cart';
import { cn } from '@/lib/utils';

const NAV = [
  { label: 'Women', href: '/shop/women' },
  { label: 'Men', href: '/shop/men' },
  { label: 'Kids', href: '/shop/kids' },
  { label: 'Accessories', href: '/shop/accessories' },
  { label: 'Sale', href: '/shop/sale', accent: true },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const openCart = useCart((s) => s.open);
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const hydrated = useCart((s) => s.hydrated);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState('');

  // Close menus on route change.
  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (term.trim()) {
      router.push(`/search?q=${encodeURIComponent(term.trim())}`);
      setSearchOpen(false);
    }
  };

  const isAdmin = session?.user?.role === 'ADMIN';

  return (
    <header className="sticky top-0 z-50 border-b border-sand/80 bg-bone/90 backdrop-blur">
      {/* announcement bar */}
      <div className="bg-ink text-center text-[11px] uppercase tracking-[0.25em] text-bone">
        <p className="py-2">Complimentary shipping on orders over $150</p>
      </div>

      <div className="container-x flex h-16 items-center justify-between gap-4">
        {/* left: mobile toggle + nav */}
        <div className="flex items-center gap-6">
          <button
            className="lg:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <BurgerIcon open={mobileOpen} />
          </button>
          <nav className="hidden items-center gap-7 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'text-xs font-medium uppercase tracking-widest transition-colors hover:text-accent',
                  item.accent ? 'text-accent' : 'text-ink',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* center: logo */}
        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 font-display text-2xl font-bold tracking-[0.3em] text-ink"
        >
          ATELIER
        </Link>

        {/* right: actions */}
        <div className="flex items-center gap-4">
          <button aria-label="Search" onClick={() => setSearchOpen((v) => !v)} className="hover:text-accent">
            <SearchIcon />
          </button>

          {session ? (
            <div className="hidden items-center gap-4 sm:flex">
              {isAdmin && (
                <Link href="/admin" className="text-xs uppercase tracking-widest hover:text-accent">
                  Admin
                </Link>
              )}
              <Link href="/account" className="text-xs uppercase tracking-widest hover:text-accent">
                Account
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="text-xs uppercase tracking-widest text-ink-muted hover:text-accent"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link href="/login" className="hidden text-xs uppercase tracking-widest hover:text-accent sm:block">
              Sign in
            </Link>
          )}

          <Link href="/account" aria-label="Account" className="hover:text-accent sm:hidden">
            <UserIcon />
          </Link>

          <button aria-label="Open cart" onClick={openCart} className="relative hover:text-accent">
            <BagIcon />
            {hydrated && count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* search bar */}
      {searchOpen && (
        <div className="border-t border-sand bg-bone">
          <form onSubmit={submitSearch} className="container-x flex items-center gap-3 py-3">
            <SearchIcon />
            <input
              autoFocus
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search for pieces, categories…"
              className="flex-1 bg-transparent py-1 text-sm focus:outline-none"
            />
            <button type="submit" className="text-xs uppercase tracking-widest hover:text-accent">
              Search
            </button>
          </form>
        </div>
      )}

      {/* mobile nav */}
      {mobileOpen && (
        <nav className="border-t border-sand bg-bone lg:hidden">
          <div className="container-x flex flex-col py-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'border-b border-sand/60 py-3 text-sm uppercase tracking-widest last:border-none',
                  item.accent && 'text-accent',
                )}
              >
                {item.label}
              </Link>
            ))}
            {!session && (
              <Link href="/login" className="py-3 text-sm uppercase tracking-widest">
                Sign in
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

function BurgerIcon({ open }: { open: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5">
      {open ? (
        <>
          <line x1="4" y1="4" x2="18" y2="18" />
          <line x1="18" y1="4" x2="4" y2="18" />
        </>
      ) : (
        <>
          <line x1="3" y1="6" x2="19" y2="6" />
          <line x1="3" y1="11" x2="19" y2="11" />
          <line x1="3" y1="16" x2="19" y2="16" />
        </>
      )}
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="9" cy="9" r="6" />
      <line x1="14" y1="14" x2="18" y2="18" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 6h12l-1 13H6L5 6Z" />
      <path d="M8 6a3 3 0 0 1 6 0" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="7" r="3.5" />
      <path d="M4 19c0-3.5 3-6 7-6s7 2.5 7 6" />
    </svg>
  );
}
