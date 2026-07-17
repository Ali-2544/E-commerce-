import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Server-side guard in addition to middleware.
  const user = await getCurrentUser();
  if (!user) redirect('/login?callbackUrl=/admin');
  if (user.role !== 'ADMIN') redirect('/');

  return (
    <div className="min-h-screen bg-bone lg:flex">
      <AdminSidebar />
      <div className="flex-1 lg:min-w-0">{children}</div>
    </div>
  );
}
