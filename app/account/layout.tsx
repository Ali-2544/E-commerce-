import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { AccountNav } from '@/components/account/AccountNav';
import { SignOutButton } from '@/components/auth/SignOutButton';

export const metadata: Metadata = {
  title: 'My Account',
  robots: { index: false },
};

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  // Middleware already gates /account/*; this is defense-in-depth and gives us
  // the user for the header.
  const user = await getCurrentUser();
  if (!user) redirect('/login?callbackUrl=/account');

  return (
    <div className="container-x py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-8">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-ink/30" />
            <p className="eyebrow">My Account</p>
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
            Hello, {user.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'ADMIN' && (
            <Link href="/admin" className="btn-outline">
              Admin panel
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>

      <div className="mt-8 gap-12 lg:grid lg:grid-cols-[1fr_200px]">
        <div className="order-1 lg:order-none">{children}</div>
        <aside className="order-none mb-8 lg:order-1 lg:mb-0">
          <AccountNav />
        </aside>
      </div>
    </div>
  );
}
