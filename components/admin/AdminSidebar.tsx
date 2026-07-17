'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/fetcher';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/admin', label: 'Dashboard', exact: true },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/messages', label: 'Messages' },
  { href: '/admin/chat', label: 'Live Chat', badge: 'chat' as const },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [unreadChats, setUnreadChats] = useState(0);

  // Poll the chat inbox so the sidebar badge stays live across admin pages.
  useEffect(() => {
    let active = true;
    const load = () =>
      apiFetch<{ totalUnread: number }>('/api/admin/chat')
        .then((r) => active && setUnreadChats(r.totalUnread))
        .catch(() => {});
    load();
    const t = setInterval(load, 10000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [pathname]);

  return (
    <aside className="flex flex-col border-r border-sand bg-white lg:h-screen lg:w-60 lg:shrink-0 lg:sticky lg:top-0">
      <div className="border-b border-sand p-6">
        <Link href="/admin" className="font-display text-xl font-bold tracking-[0.25em]">
          ATELIER
        </Link>
        <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-ink-muted">Admin</p>
      </div>

      <nav className="flex flex-1 flex-row gap-1 overflow-x-auto p-3 lg:flex-col">
        {LINKS.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          const showBadge = link.badge === 'chat' && unreadChats > 0;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center justify-between gap-2 whitespace-nowrap px-4 py-2.5 text-sm transition-colors',
                active ? 'bg-ink text-bone' : 'text-ink-soft hover:bg-sand/60',
              )}
            >
              {link.label}
              {showBadge && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                  {unreadChats}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sand p-3">
        <Link href="/" className="block px-4 py-2 text-xs uppercase tracking-widest text-ink-muted hover:text-accent">
          ← View store
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="block w-full px-4 py-2 text-left text-xs uppercase tracking-widest text-ink-muted hover:text-accent"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
