'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';
import { formatDate, cn } from '@/lib/utils';
import type { ConversationDTO } from '@/lib/types';
import { AdminHeader } from './AdminHeader';

const POLL_MS = 5000;

export function ChatClient() {
  const showToast = useToast((s) => s.show);
  const [conversations, setConversations] = useState<ConversationDTO[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [thread, setThread] = useState<ConversationDTO | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async () => {
    try {
      const { conversations } = await apiFetch<{ conversations: ConversationDTO[] }>('/api/admin/chat');
      setConversations(conversations);
    } catch {
      /* keep the current list on a transient error */
    } finally {
      setLoading(false);
    }
  }, []);

  const loadThread = useCallback(async (id: string) => {
    try {
      const { conversation } = await apiFetch<{ conversation: ConversationDTO }>(`/api/admin/chat/${id}`);
      setThread(conversation);
    } catch {
      /* ignore transient errors */
    }
  }, []);

  // Poll the list continuously so new customer messages surface live.
  useEffect(() => {
    loadList();
    const t = setInterval(loadList, POLL_MS);
    return () => clearInterval(t);
  }, [loadList]);

  // Poll the open thread.
  useEffect(() => {
    if (!selectedId) return;
    loadThread(selectedId);
    const t = setInterval(() => loadThread(selectedId), POLL_MS);
    return () => clearInterval(t);
  }, [selectedId, loadThread]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [thread]);

  const openConversation = (c: ConversationDTO) => {
    setSelectedId(c.id);
    setThread(c);
    // Optimistically clear its unread badge in the list.
    setConversations((list) =>
      list.map((x) => (x.id === c.id ? { ...x, unreadFromCustomer: 0 } : x)),
    );
  };

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !reply.trim()) return;
    setSending(true);
    try {
      const { conversation } = await apiFetch<{ conversation: ConversationDTO }>(
        `/api/admin/chat/${selectedId}`,
        { method: 'POST', body: JSON.stringify({ body: reply.trim() }) },
      );
      setThread(conversation);
      setReply('');
      loadList();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to send reply', 'error');
    } finally {
      setSending(false);
    }
  };

  const toggleStatus = async () => {
    if (!thread) return;
    const next = thread.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    try {
      const { conversation } = await apiFetch<{ conversation: ConversationDTO }>(
        `/api/admin/chat/${thread.id}`,
        { method: 'PATCH', body: JSON.stringify({ status: next }) },
      );
      setThread(conversation);
      loadList();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to update', 'error');
    }
  };

  const totalUnread = conversations.reduce((n, c) => n + (c.unreadFromCustomer ?? 0), 0);

  return (
    <div className="p-6 lg:p-10">
      <AdminHeader
        title="Live Chat"
        description={totalUnread > 0 ? `${totalUnread} unread message${totalUnread === 1 ? '' : 's'}` : 'Customer conversations'}
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* conversation list */}
        <div className="border border-sand bg-white">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton h-16" />
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-muted">No conversations yet.</p>
          ) : (
            <ul className="divide-y divide-sand">
              {conversations.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => openConversation(c)}
                    className={cn(
                      'w-full px-4 py-4 text-left transition-colors hover:bg-sand/30',
                      selectedId === c.id && 'bg-sand/40',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        {(c.unreadFromCustomer ?? 0) > 0 && (
                          <span className="flex h-2 w-2 shrink-0 rounded-full bg-accent" />
                        )}
                        {c.displayName}
                        {!c.userId && <span className="text-[10px] uppercase tracking-widest text-ink-muted">Guest</span>}
                      </span>
                      <span className="shrink-0 text-[11px] text-ink-muted">{formatDate(c.lastMessageAt)}</span>
                    </div>
                    <p className="mt-1 truncate text-sm text-ink-soft">
                      {c.lastMessagePreview ?? 'No messages yet'}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      {c.status === 'CLOSED' && (
                        <span className="text-[10px] uppercase tracking-widest text-ink-muted">Closed</span>
                      )}
                      {(c.unreadFromCustomer ?? 0) > 0 && (
                        <span className="rounded-full bg-accent px-1.5 text-[10px] font-semibold text-white">
                          {c.unreadFromCustomer}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* thread */}
        <div className="flex min-h-[540px] flex-col border border-sand bg-white">
          {!thread ? (
            <div className="flex flex-1 items-center justify-center p-10 text-center text-sm text-ink-muted">
              Select a conversation to reply.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-sand px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-semibold">{thread.displayName}</h2>
                  {thread.guestEmail && (
                    <a href={`mailto:${thread.guestEmail}`} className="text-xs text-ink-muted hover:text-accent">
                      {thread.guestEmail}
                    </a>
                  )}
                </div>
                <button
                  onClick={toggleStatus}
                  className="text-xs uppercase tracking-widest text-ink-muted hover:text-accent"
                >
                  {thread.status === 'OPEN' ? 'Close' : 'Reopen'}
                </button>
              </div>

              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-sand/20 px-5 py-4">
                {thread.messages.map((m) => (
                  <div key={m.id} className={cn('flex', m.sender === 'ADMIN' ? 'justify-end' : 'justify-start')}>
                    <div
                      className={cn(
                        'max-w-[70%] whitespace-pre-wrap px-3.5 py-2 text-sm',
                        m.sender === 'ADMIN'
                          ? 'rounded-l-xl rounded-tr-xl bg-ink text-bone'
                          : 'rounded-r-xl rounded-tl-xl bg-white text-ink',
                      )}
                    >
                      {m.body}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={sendReply} className="flex items-center gap-2 border-t border-sand p-3">
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type your reply…"
                  className="field flex-1 py-2.5"
                  aria-label="Reply"
                />
                <button type="submit" disabled={sending || !reply.trim()} className="btn-primary shrink-0 px-5 py-2.5">
                  {sending ? '…' : 'Send'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
