import Link from 'next/link';
import type { ProfileDTO } from '@/lib/types';

// An address only counts as usable at checkout when every required line is
// present — a half-filled profile should prompt, not pretend to be complete.
export function hasCompleteAddress(p: ProfileDTO | null): boolean {
  return !!(p?.address && p.city && p.state && p.zip && p.country && p.phone);
}

export function AddressCard({ profile }: { profile: ProfileDTO | null }) {
  if (!profile?.address) {
    return (
      <div className="border border-dashed border-sand bg-white p-8 text-center">
        <p className="text-sm text-ink-muted">
          You haven&apos;t saved a shipping address yet.
        </p>
        <p className="mx-auto mt-1 max-w-sm text-xs text-ink-muted">
          Save one and it will be filled in automatically every time you check out.
        </p>
        <Link href="/account/profile" className="btn-outline mt-5">
          Add address
        </Link>
      </div>
    );
  }

  const complete = hasCompleteAddress(profile);

  return (
    <div className="border border-sand bg-white p-6">
      <address className="not-italic text-sm leading-relaxed">
        <span className="font-medium">{profile.name}</span>
        <br />
        {profile.address}
        <br />
        {[profile.city, profile.state].filter(Boolean).join(', ')} {profile.zip}
        <br />
        {profile.country}
        {profile.phone && (
          <>
            <br />
            <span className="text-ink-muted">{profile.phone}</span>
          </>
        )}
      </address>

      {!complete && (
        <p className="mt-4 border-t border-sand pt-4 text-xs text-accent">
          This address is incomplete, so checkout will still ask you to finish it.{' '}
          <Link href="/account/profile" className="underline">
            Complete it now
          </Link>
        </p>
      )}
    </div>
  );
}
