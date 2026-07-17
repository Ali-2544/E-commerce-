'use client';

import { SessionProvider, useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { useCart } from '@/lib/store/cart';

// Reconciles the cart store with the auth session:
//  - on login  → merge the guest cart into the DB cart, then adopt the DB cart
//  - on logout → drop the in-memory authenticated cart
function CartSync() {
  const { status } = useSession();
  const syncOnLogin = useCart((s) => s.syncOnLogin);
  const onLogout = useCart((s) => s.onLogout);
  const hydrated = useCart((s) => s.hydrated);
  const prevStatus = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (status === 'loading') return;

    if (status === 'authenticated' && prevStatus.current !== 'authenticated') {
      void syncOnLogin();
    }
    if (status === 'unauthenticated' && prevStatus.current === 'authenticated') {
      onLogout();
    }
    prevStatus.current = status;
  }, [status, hydrated, syncOnLogin, onLogout]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSync />
      {children}
    </SessionProvider>
  );
}
