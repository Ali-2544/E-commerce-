'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import type { ConversationDTO, ChatMessageDTO } from '@/lib/types';
import { cn } from '@/lib/utils';

const LS = {
  id: 'atelier-chat-id',
  name: 'atelier-chat-name',
  email: 'atelier-chat-email',
  seen: 'atelier-chat-seen', // number of admin messages the customer has seen
};

const POLL_OPEN = 4000;
const POLL_CLOSED = 20000;

export function ChatWidget() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const authed = status === 'authenticated';

  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seenAdminCount, setSeenAdminCount] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Guests must give a name + email before their first message. Logged-in users
  // are identified by their session.
  const needsIdentity = !authed && !conversationId;

  // ---- hydrate from localStorage ----
  useEffect(() => {
    setConversationId(localStorage.getItem(LS.id));
    setName(localStorage.getItem(LS.name) ?? '');
    setEmail(localStorage.getItem(LS.email) ?? '');
    setSeenAdminCount(Number(localStorage.getItem(LS.seen) ?? '0'));
    setHydrated(true);
  }, []);

  const adminCount = messages.filter((m) => m.sender === 'ADMIN').length;
  const unread = Math.max(0, adminCount - seenAdminCount);

  const applyConversation = useCallback((c: ConversationDTO | null) => {
    if (!c) return;
    setMessages(c.messages);
    setConversationId(c.id);
    try {
      localStorage.setItem(LS.id, c.id);
    } catch {
      /* ignore */
    }
  }, []);

  // ---- fetch current thread ----
  const fetchThread = useCallback(async () => {
    // A guest with no stored conversation has nothing to fetch yet.
    if (!authed && !conversationId) return;
    try {
      const qs = conversationId ? `?conversationId=${encodeURIComponent(conversationId)}` : '';
      const { conversation } = await apiFetch<{ conversation: ConversationDTO | null }>(`/api/chat${qs}`);
      if (conversation) applyConversation(conversation);
    } catch {
      /* transient network errors are fine — the next poll retries */
    }
  }, [authed, conversationId, applyConversation]);

  // ---- polling ----
  useEffect(() => {
    if (!hydrated) return;
    fetchThread();
    const hasThread = authed || !!conversationId;
    if (!hasThread && !open) return;
    const interval = setInterval(fetchThread, open ? POLL_OPEN : POLL_CLOSED);
    return () => clearInterval(interval);
  }, [hydrated, open, authed, conversationId, fetchThread]);

  // ---- mark admin messages seen while the panel is open ----
  useEffect(() => {
    if (open && adminCount !== seenAdminCount) {
      setSeenAdminCount(adminCount);
      try {
        localStorage.setItem(LS.seen, String(adminCount));
      } catch {
        /* ignore */
      }
    }
  }, [open, adminCount, seenAdminCount]);

  // ---- autoscroll to newest ----
  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const body = draft.trim();
    if (!body) return;
    if (needsIdentity) {
      if (name.trim().length < 2) return setError('Please enter your name');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a valid email');
    }

    // Optimistic append.
    const optimistic: ChatMessageDTO = {
      id: `tmp-${Date.now()}`,
      sender: 'CUSTOMER',
      body,
      createdAt: new Date().toISOString(),
    };
    setMessages((m) => [...m, optimistic]);
    setDraft('');
    setSending(true);

    try {
      if (!authed) {
        try {
          localStorage.setItem(LS.name, name.trim());
          localStorage.setItem(LS.email, email.trim());
        } catch {
          /* ignore */
        }
      }

      const { conversation } = await apiFetch<{ conversation: ConversationDTO }>('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          conversationId: conversationId ?? undefined,
          name: authed ? undefined : name.trim(),
          email: authed ? undefined : email.trim(),
          body,
        }),
      });
      applyConversation(conversation);
    } catch (err) {
      // Roll back the optimistic message and restore the draft.
      setMessages((m) => m.filter((x) => x.id !== optimistic.id));
      setDraft(body);
      setError(err instanceof ApiClientError ? err.message : 'Could not send. Try again.');
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  // Hide on the admin side — admins reply from the admin chat inbox.
  if (pathname.startsWith('/admin')) return null;

  return (
    <>
      {/* launcher */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close chat' : 'Open chat'}
        className={cn(
          'fixed bottom-6 right-6 z-[75] flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition-all duration-300 hover:scale-105',
          open ? 'bg-ink text-bone' : 'bg-accent text-white',
        )}
      >
        {open ? <CloseIcon /> : <ChatIcon />}
        {!open && hydrated && unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold text-bone">
            {unread}
          </span>
        )}
      </button>

      {/* panel */}
      <div
        role="dialog"
        aria-label="Chat with Atelier"
        className={cn(
          'fixed bottom-24 right-6 z-[75] flex w-[calc(100vw-3rem)] max-w-sm origin-bottom-right flex-col overflow-hidden border border-sand bg-bone shadow-2xl transition-all duration-200',
          open ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0',
        )}
        style={{ height: 'min(32rem, calc(100vh - 8rem))' }}
      >
        {/* header */}
        <div className="flex items-center gap-3 bg-ink px-5 py-4 text-bone">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bone/15 font-display text-sm font-bold">
            A
          </span>
          <div className="flex-1">
            <p className="font-display text-base font-semibold leading-tight">Atelier Support</p>
            <p className="text-[11px] text-bone/60">Typically replies within a few hours</p>
          </div>
        </div>

        {/* messages */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-sand/20 px-4 py-4">
          <div className="mx-auto max-w-[85%] rounded-lg bg-white px-3 py-2 text-center text-xs text-ink-muted">
            👋 Hi{authed && session?.user?.name ? `, ${session.user.name.split(' ')[0]}` : ''}! Ask us
            anything about sizing, orders or returns.
          </div>

          {messages.map((m) => (
            <div
              key={m.id}
              className={cn('flex', m.sender === 'CUSTOMER' ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[80%] whitespace-pre-wrap px-3.5 py-2 text-sm',
                  m.sender === 'CUSTOMER'
                    ? 'rounded-l-xl rounded-tr-xl bg-ink text-bone'
                    : 'rounded-r-xl rounded-tl-xl bg-white text-ink',
                )}
              >
                {m.sender === 'ADMIN' && (
                  <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-widest text-accent">
                    Atelier
                  </span>
                )}
                {m.body}
              </div>
            </div>
          ))}
        </div>

        {/* composer */}
        <form onSubmit={send} className="border-t border-sand bg-bone p-3">
          {needsIdentity && (
            <div className="mb-2 grid grid-cols-2 gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="field py-2 text-sm"
                aria-label="Your name"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="field py-2 text-sm"
                aria-label="Your email"
              />
            </div>
          )}
          {error && <p className="mb-2 text-xs text-accent">{error}</p>}
          <div className="flex items-end gap-2">
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type a message…"
              className="field flex-1 py-2.5 text-sm"
              aria-label="Message"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="flex h-11 w-11 shrink-0 items-center justify-center bg-ink text-bone transition-opacity hover:bg-ink-soft disabled:opacity-40"
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

function ChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5h16v11H8l-4 4V5Z" />
      <line x1="8" y1="9.5" x2="16" y2="9.5" />
      <line x1="8" y1="12.5" x2="13" y2="12.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <line x1="5" y1="5" x2="17" y2="17" />
      <line x1="17" y1="5" x2="5" y2="17" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
    </svg>
  );
}
