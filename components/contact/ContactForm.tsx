'use client';

import { useState } from 'react';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';
import { messageSchema } from '@/lib/validations';

const EMPTY = { name: '', email: '', subject: '', body: '' };

export function ContactForm() {
  const showToast = useToast((s) => s.show);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const setField = (k: keyof typeof EMPTY, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = messageSchema.safeParse(form);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && !fe[key]) fe[key] = issue.message;
      }
      setErrors(fe);
      return;
    }

    setSending(true);
    try {
      await apiFetch('/api/messages', { method: 'POST', body: JSON.stringify(parsed.data) });
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="border border-sand bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ink text-xl text-bone">✓</div>
        <h2 className="mt-4 font-display text-2xl font-semibold">Message sent</h2>
        <p className="mt-2 text-sm text-ink-muted">Thanks for reaching out — we&apos;ll be in touch shortly.</p>
        <button onClick={() => setSent(false)} className="btn-outline mt-6">Send another</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label">Name</label>
          <input value={form.name} onChange={(e) => setField('name', e.target.value)} className="field" />
          {errors.name && <p className="mt-1 text-xs text-accent">{errors.name}</p>}
        </div>
        <div>
          <label className="field-label">Email</label>
          <input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} className="field" />
          {errors.email && <p className="mt-1 text-xs text-accent">{errors.email}</p>}
        </div>
      </div>
      <div>
        <label className="field-label">Subject</label>
        <input value={form.subject} onChange={(e) => setField('subject', e.target.value)} className="field" />
        {errors.subject && <p className="mt-1 text-xs text-accent">{errors.subject}</p>}
      </div>
      <div>
        <label className="field-label">Message</label>
        <textarea value={form.body} onChange={(e) => setField('body', e.target.value)} rows={6} className="field resize-y" />
        {errors.body && <p className="mt-1 text-xs text-accent">{errors.body}</p>}
      </div>
      <button type="submit" disabled={sending} className="btn-primary">
        {sending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
