'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';
import { profileSchema } from '@/lib/validations';
import type { ProfileDTO } from '@/lib/types';

export function ProfileForm({ profile }: { profile: ProfileDTO }) {
  const router = useRouter();
  const showToast = useToast((s) => s.show);

  const [form, setForm] = useState({
    name: profile.name ?? '',
    phone: profile.phone ?? '',
    address: profile.address ?? '',
    city: profile.city ?? '',
    state: profile.state ?? '',
    zip: profile.zip ?? '',
    country: profile.country ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const setField = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && !fe[key]) fe[key] = issue.message;
      }
      setErrors(fe);
      showToast('Please check the highlighted fields', 'error');
      return;
    }

    setSaving(true);
    try {
      await apiFetch('/api/account/profile', {
        method: 'PATCH',
        body: JSON.stringify(parsed.data),
      });
      showToast('Profile saved', 'success');
      router.refresh();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Could not save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* details */}
      <section className="border border-sand bg-white p-6">
        <h2 className="font-display text-xl font-semibold">Your details</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Your email is used to sign in and can&apos;t be changed here.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Full name" value={form.name} onChange={(v) => setField('name', v)} error={errors.name} />
          <div>
            <label className="field-label">Email</label>
            <input value={profile.email} disabled className="field cursor-not-allowed bg-sand/40 text-ink-muted" />
          </div>
          <Field
            label="Phone"
            value={form.phone}
            onChange={(v) => setField('phone', v)}
            error={errors.phone}
            className="sm:col-span-2"
          />
        </div>
      </section>

      {/* address */}
      <section className="border border-sand bg-white p-6">
        <h2 className="font-display text-xl font-semibold">Default shipping address</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Saved here once, then filled in automatically at every checkout. You can still edit it
          per order.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field
            label="Address"
            value={form.address}
            onChange={(v) => setField('address', v)}
            error={errors.address}
            className="sm:col-span-2"
          />
          <Field label="City" value={form.city} onChange={(v) => setField('city', v)} error={errors.city} />
          <Field label="State / Region" value={form.state} onChange={(v) => setField('state', v)} error={errors.state} />
          <Field label="ZIP / Postal code" value={form.zip} onChange={(v) => setField('zip', v)} error={errors.zip} />
          <Field label="Country" value={form.country} onChange={(v) => setField('country', v)} error={errors.country} />
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="field-label">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field"
        aria-invalid={!!error}
      />
      {error && <p className="mt-1 text-xs text-accent">{error}</p>}
    </div>
  );
}
