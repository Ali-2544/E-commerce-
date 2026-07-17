import { redirect, notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { getProfile } from '@/lib/data';
import { ProfileForm } from '@/components/account/ProfileForm';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?callbackUrl=/account/profile');

  const profile = await getProfile(user.id);
  if (!profile) notFound();

  return (
    <div>
      <h2 className="mb-6 font-display text-2xl font-semibold">Profile &amp; Address</h2>
      <ProfileForm profile={profile} />
    </div>
  );
}
