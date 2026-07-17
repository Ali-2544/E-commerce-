'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';
import { formatDate, cn } from '@/lib/utils';
import type { MessageDTO } from '@/lib/types';
import { AdminHeader } from './AdminHeader';

export function MessagesClient() {
  const showToast = useToast((s) => s.show);
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const url = filter === 'UNREAD' ? '/api/admin/messages?status=UNREAD' : '/api/admin/messages';
    apiFetch<{ messages: MessageDTO[] }>(url)
      .then((res) => setMessages(res.messages))
      .catch(() => showToast('Failed to load messages', 'error'))
      .finally(() => setLoading(false));
  }, [filter, showToast]);

  useEffect(() => load(), [load]);

  const selected = messages.find((m) => m.id === selectedId) ?? null;

  const patchLocal = (updated: MessageDTO) =>
    setMessages((list) => list.map((m) => (m.id === updated.id ? updated : m)));

  const openMessage = async (message: MessageDTO) => {
    setSelectedId(message.id);
    setReply(message.reply ?? '');
    if (message.status === 'UNREAD') {
      try {
        const res = await apiFetch<{ message: MessageDTO }>(`/api/admin/messages/${message.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'READ' }),
        });
        patchLocal(res.message);
      } catch {
        /* non-critical */
      }
    }
  };

  const sendReply = async () => {
    if (!selected || !reply.trim()) return;
    setSending(true);
    try {
      const res = await apiFetch<{ message: MessageDTO }>(`/api/admin/messages/${selected.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ reply: reply.trim() }),
      });
      patchLocal(res.message);
      showToast('Reply saved', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to save reply', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 lg:p-10">
      <AdminHeader title="Messages" description="Customer enquiries from the contact form." />

      <div className="mb-5 flex gap-1 border-b border-sand">
        {(['ALL', 'UNREAD'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'px-4 py-2.5 text-xs uppercase tracking-widest transition-colors',
              filter === f ? 'border-b-2 border-ink text-ink' : 'text-ink-muted hover:text-ink',
            )}
          >
            {f === 'ALL' ? 'All' : 'Unread'}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* list */}
        <div className="border border-sand bg-white">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-16" />)}
            </div>
          ) : messages.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-muted">No messages.</p>
          ) : (
            <ul className="divide-y divide-sand">
              {messages.map((m) => (
                <li key={m.id}>
                  <button
                    onClick={() => openMessage(m)}
                    className={cn(
                      'w-full px-4 py-4 text-left transition-colors hover:bg-sand/30',
                      selectedId === m.id && 'bg-sand/40',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        {m.status === 'UNREAD' && <span className="h-2 w-2 rounded-full bg-accent" />}
                        {m.name}
                      </span>
                      <span className="text-[11px] text-ink-muted">{formatDate(m.createdAt)}</span>
                    </div>
                    <p className="mt-1 truncate text-sm text-ink-soft">{m.subject}</p>
                    {m.status === 'REPLIED' && (
                      <span className="mt-1 inline-block text-[10px] uppercase tracking-widest text-green-700">Replied</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* detail */}
        <div className="border border-sand bg-white">
          {!selected ? (
            <div className="flex h-full items-center justify-center p-10 text-center text-sm text-ink-muted">
              Select a message to read it.
            </div>
          ) : (
            <div className="p-6">
              <div className="border-b border-sand pb-4">
                <h2 className="font-display text-xl font-semibold">{selected.subject}</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  From {selected.name} · <a href={`mailto:${selected.email}`} className="hover:text-accent">{selected.email}</a>
                </p>
                <p className="text-xs text-ink-muted">{formatDate(selected.createdAt)}</p>
              </div>

              <p className="whitespace-pre-wrap py-6 text-sm leading-relaxed text-ink-soft">{selected.body}</p>

              <div className="border-t border-sand pt-5">
                <label className="field-label">Reply</label>
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={5}
                  placeholder="Write a reply…"
                  className="field resize-y"
                />
                <p className="mt-1 text-xs text-ink-muted">
                  Saving a reply marks this message as replied. (Email delivery is out of scope for this build.)
                </p>
                <button onClick={sendReply} disabled={sending || !reply.trim()} className="btn-primary mt-3">
                  {sending ? 'Saving…' : 'Save reply'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
