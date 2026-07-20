import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { DEFAULT_AVATAR_SRC } from '../constants/profileDefaults';
import { resolveUserProfilePhoto } from '../services/ecoswapProfileApi';
import { getStoredAuthToken, isLoggedIn, fetchCurrentUser } from '../services/ecoswapAuthApi';
import { useProfileAvatar } from '../hooks/useProfileAvatar';
import {
  bootstrapOwnerDirectoryFromApi,
  getChatAttachment,
  getChatThreads,
  getThreadMessages,
  resolveOwnerUserIdForProduct,
  sendThreadMessage,
} from '../services/api';
import {
  buildPendingConversation,
  fetchMyConversations,
  isPendingConversationId,
  markConversationAsRead,
} from '../services/ecoswapChatApi';
import { fetchMyItems, isLikelyUuid } from '../services/ecoswapItemsApi';
import { notifyNotificationsUpdated } from '../utils/notificationsStore';

function IconSmile() {
  return (
    <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75h.008v.008H9.75V9.75zm4.5 0h.008v.008h-.008V9.75z"
      />
    </svg>
  );
}

function IconPaperclip() {
  return (
    <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l9.75-9.75a3 3 0 014.243 4.243l-9.75 9.75a1.5 1.5 0 01-2.122-2.122l7.5-7.5"
      />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}

function SentReceipt({ incoming = false }) {
  return (
    <span
      className={`select-none text-[11px] font-normal ${incoming ? 'text-slate-400' : 'text-white/70'}`}
      aria-label="Sent"
    >
      ✓
    </span>
  );
}

function ReadReceipt({ incoming = false }) {
  return (
    <span
      className={`select-none text-[11px] font-normal tracking-tighter ${incoming ? 'text-accent' : 'text-white/90'}`}
      aria-label="Read"
    >
      ✓✓
    </span>
  );
}

function resolvePartnerAvatar(thread) {
  if (!thread) return '';
  const rid = thread.receiverId;
  return (rid && resolveUserProfilePhoto(rid)) || '';
}

function enrichThreadsWithAvatars(threads) {
  return (threads || []).map((t) => ({
    ...t,
    avatarSrc: resolvePartnerAvatar(t) || '',
  }));
}

function ThreadAvatar({ src, name = '', profileTo }) {
  const inner = src ? (
    <img src={src} alt={name ? `${name} avatar` : ''} className="h-full w-full object-cover" />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-slate-300/90">
      <svg className="h-6 w-6 text-slate-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
        <path d="M4 20a8 8 0 0116 0H4z" />
      </svg>
    </div>
  );

  const shellClass =
    'h-11 w-11 shrink-0 overflow-hidden rounded-full bg-slate-200 ring-2 ring-white shadow-sm sm:h-12 sm:w-12';

  if (profileTo) {
    return (
      <Link
        to={profileTo}
        onClick={(e) => e.stopPropagation()}
        className={`${shellClass} block transition hover:ring-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2`}
        aria-label={name ? `View ${name}'s profile` : 'View profile'}
      >
        {inner}
      </Link>
    );
  }

  return <div className={shellClass}>{inner}</div>;
}

function ReplyToListingBar({ attachment, onCancel }) {
  if (!attachment) return null;
  return (
    <div className="mx-auto mb-3 flex max-w-3xl items-center gap-3 rounded-2xl border border-accent/20 bg-emerald-50/60 px-4 py-3">
      <img
        src={attachment.imageSrc}
        alt=""
        className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-slate-200/80"
      />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-accent">Reply to product</p>
        <p className="truncate text-sm font-semibold text-slate-900">{attachment.title}</p>
        <p className="truncate text-xs text-slate-600">{attachment.condition}</p>
      </div>
      <button
        type="button"
        onClick={onCancel}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-white hover:text-slate-800"
        aria-label="Cancel reply to listing"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

function ProductAttachmentCard({ attachment }) {
  if (!attachment) return null;
  return (
    <div className="mb-3 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
      <Link
        to={`/product/${attachment.productId}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
          <img
            src={attachment.imageSrc}
            alt=""
            className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
          />
        </div>
        <div className="border-t border-slate-100 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">{attachment.category}</p>
          <p className="mt-1 font-semibold text-slate-900">{attachment.title}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{attachment.description}</p>
          <span className="mt-3 inline-flex items-center text-xs font-semibold text-accent">View listing →</span>
        </div>
      </Link>
    </div>
  );
}

export default function ChatPage() {
  const { ownerId } = useParams();
  const { avatarSrc: myAvatarSrc } = useProfileAvatar();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeId, setActiveId] = useState('');
  const [input, setInput] = useState('');
  const [mobilePanel, setMobilePanel] = useState('chat');
  const [conversations, setConversations] = useState([]);
  const [threadQuery, setThreadQuery] = useState('');
  const [attachmentsByProductId, setAttachmentsByProductId] = useState({});
  const [replyAttachment, setReplyAttachment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const replyProductId = searchParams.get('replyTo');

  async function resolveInitialThreads(fetched, routeOwnerId, replyTo, ownerNameParam) {
    const relatedProductId = replyTo && isLikelyUuid(replyTo) ? String(replyTo) : null;

    if (routeOwnerId && isLikelyUuid(routeOwnerId)) {
      let ownerUserId = String(routeOwnerId);

      // Legacy URLs used product id in the route — resolve real owner user id.
      try {
        const maybeItem = await fetchMyItems(routeOwnerId);
        if (maybeItem?.id && String(maybeItem.id) === String(routeOwnerId)) {
          const resolved = await resolveOwnerUserIdForProduct(routeOwnerId, maybeItem.ownerName);
          if (resolved) {
            ownerUserId = resolved;
          } else {
            return {
              threads: fetched,
              activeId: '',
              loadError: `Could not find owner for "${maybeItem.ownerName || 'this product'}".`,
            };
          }
        }
      } catch {
        /* route param is a user id, not a product id */
      }

      const existing =
        fetched.find((t) => t.id === ownerUserId) ??
        fetched.find((t) => String(t.receiverId) === String(ownerUserId));

      if (existing) {
        return {
          threads: fetched.map((t) =>
            t.id === existing.id && relatedProductId ? { ...t, relatedProductId } : t
          ),
          activeId: existing.id,
        };
      }

      const pending = buildPendingConversation({
        receiverId: ownerUserId,
        name: ownerNameParam || 'User',
        relatedProductId,
      });
      return { threads: [pending, ...fetched], activeId: pending.id };
    }

    if (!routeOwnerId && !replyTo) {
      return { threads: fetched, activeId: fetched[0]?.id ?? '' };
    }

    return { threads: fetched, activeId: fetched[0]?.id ?? '' };
  }

  useEffect(() => {
    let isMounted = true;

    async function loadThreads() {
      setLoading(true);
      setLoadError('');
      if (!isLoggedIn()) {
        if (isMounted) {
          setConversations([]);
          setActiveId('');
          setLoading(false);
        }
        return;
      }
      try {
        await fetchCurrentUser();
        await bootstrapOwnerDirectoryFromApi();
        const fetched = await getChatThreads();
        if (!isMounted) return;
        const { threads, activeId: nextActiveId, loadError: threadError } =
          await resolveInitialThreads(
            fetched,
            ownerId,
            searchParams.get('replyTo'),
            searchParams.get('ownerName')
          );
        setConversations(enrichThreadsWithAvatars(threads));
        setActiveId(nextActiveId);
        if (threadError) setLoadError(threadError);
      } catch (e) {
        if (!isMounted) return;
        setConversations([]);
        setActiveId('');
        setLoadError(e?.message || 'Could not load conversations.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadThreads();
    return () => {
      isMounted = false;
    };
  }, [ownerId, searchParams]);

  useEffect(() => {
    if (!replyProductId) {
      setReplyAttachment(null);
      return;
    }
    let isMounted = true;
    async function loadReplyAttachment() {
      const attachment = await getChatAttachment(replyProductId);
      if (isMounted) {
        setReplyAttachment(attachment);
      }
    }
    loadReplyAttachment();
    return () => {
      isMounted = false;
    };
  }, [replyProductId]);

  const activeConversation = useMemo(() => {
    if (!activeId) return null;
    return conversations.find((c) => c.id === activeId) ?? null;
  }, [conversations, activeId]);

  useEffect(() => {
    if (!activeId || isPendingConversationId(activeId)) return;
    let cancelled = false;
    (async () => {
      try {
        const msgs = await getThreadMessages(activeId);
        if (cancelled) return;
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeId ? { ...c, messages: msgs, unread: false, preview: msgs[msgs.length - 1]?.text || c.preview } : c
          )
        );
        try {
          await markConversationAsRead(activeId);
          notifyNotificationsUpdated();
          const threads = await fetchMyConversations();
          if (cancelled) return;
          setConversations((prev) => {
            const byId = new Map(prev.map((c) => [c.id, c]));
            const merged = threads.map((t) => {
              const existing = byId.get(t.id);
              return existing
                ? { ...existing, ...t, messages: existing.messages?.length ? existing.messages : t.messages, unread: false }
                : t;
            });
            return enrichThreadsWithAvatars(merged);
          });
        } catch {
          /* non-fatal */
        }
      } catch {
        /* keep list preview messages */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  const baseMessages = useMemo(() => activeConversation?.messages ?? [], [activeConversation]);

  useEffect(() => {
    const productIds = new Set();
    conversations.forEach((thread) => {
      if (thread.relatedProductId) productIds.add(thread.relatedProductId);
    });
    baseMessages.forEach((message) => {
      if (message.productId) productIds.add(message.productId);
    });
    if (productIds.size === 0) return;

    let isMounted = true;
    async function loadAttachments() {
      const ids = [...productIds];
      const results = await Promise.all(ids.map((id) => getChatAttachment(id)));
      if (!isMounted) return;
      setAttachmentsByProductId((prev) => {
        const next = { ...prev };
        ids.forEach((id, idx) => {
          next[id] = results[idx];
        });
        return next;
      });
    }
    loadAttachments();
    return () => {
      isMounted = false;
    };
  }, [conversations, baseMessages, activeId]);

  const profilePhoto = myAvatarSrc || (getStoredAuthToken() ? '' : DEFAULT_AVATAR_SRC);
  const activeThread = activeConversation;
  const [partnerAvatarSrc, setPartnerAvatarSrc] = useState('');

  useEffect(() => {
    if (!activeThread) {
      setPartnerAvatarSrc('');
      return;
    }
    setPartnerAvatarSrc(resolvePartnerAvatar(activeThread) || '');
  }, [activeThread]);

  const messages = useMemo(() => [...baseMessages], [baseMessages]);

  const filteredThreads = useMemo(() => {
    const q = threadQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (t) =>
        (t.name || '').toLowerCase().includes(q) || (t.preview || '').toLowerCase().includes(q)
    );
  }, [threadQuery, conversations]);

  const clearReplyParam = () => {
    setSearchParams({}, { replace: true });
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || !activeId) return;
    const attachId = replyProductId;
    const receiverId = activeThread?.receiverId;
    if (!receiverId) {
      window.alert('Cannot send: missing recipient. Log in and open a conversation from the backend list.');
      return;
    }
    try {
      const payload = await sendThreadMessage({
        threadId: activeId,
        text,
        productId: attachId ?? undefined,
        receiverId,
        recipientName: activeThread?.name,
      });

      if (payload.messages?.length) {
        setConversations((prev) => {
          const realId = payload.threadId ?? activeId;
          const withoutPending = prev.filter(
            (c) => !isPendingConversationId(c.id) || c.receiverId !== receiverId
          );
          const exists = withoutPending.some((c) => c.id === realId);
          if (exists) {
            return withoutPending.map((c) =>
              c.id === realId
                ? {
                    ...c,
                    messages: payload.messages,
                    preview: text,
                    time: payload.message?.time || c.time,
                    pending: false,
                  }
                : c
            );
          }
          return withoutPending;
        });
        if (payload.threadId && payload.threadId !== activeId) {
          const refreshed = await getChatThreads();
          setConversations(refreshed);
          setActiveId(payload.threadId);
        }
      } else {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeId
              ? {
                  ...c,
                  id: payload.threadId ?? c.id,
                  messages: [...(c.messages ?? []), payload.message],
                  preview: text,
                  time: payload.message.time,
                  pending: false,
                }
              : c
          )
        );
        if (payload.threadId && payload.threadId !== activeId) {
          setActiveId(payload.threadId);
        }
      }

      setInput('');
      if (attachId) clearReplyParam();
    } catch (e) {
      window.alert(e?.message || 'Failed to send message');
    }
  };

  const selectThread = (id) => {
    setActiveId(id);
    setMobilePanel('chat');
  };

  const relatedThumb = activeThread?.relatedProductId
    ? attachmentsByProductId[activeThread.relatedProductId]
    : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-surface">
        <div className="mx-auto max-w-[1440px] px-4 py-10 text-center text-slate-500">Loading conversations...</div>
      </div>
    );
  }

  if (!activeThread) {
    const hasToken = Boolean(getStoredAuthToken());
    const hasThreads = conversations.length > 0;
    return (
      <div className="min-h-screen bg-surface">
        <div className="mx-auto max-w-[1440px] px-4 py-6 md:px-8">
          {hasThreads ? (
            <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-[420px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card md:max-w-[360px]">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-lg font-bold text-slate-900">Messages</h2>
                <p className="mt-1 text-xs text-slate-500">Select a conversation to start chatting</p>
              </div>
              <ul className="min-h-0 flex-1 overflow-y-auto">
                {conversations.map((t) => (
                  <li key={t.id} className="border-b border-slate-100 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(t.id);
                        setMobilePanel('chat');
                      }}
                      className="flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-slate-50"
                    >
                      <ThreadAvatar src={t.avatarSrc} name={t.name} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">{t.name}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{t.preview || 'No messages yet'}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mx-auto max-w-lg px-4 py-16 text-center text-slate-600">
              <p className="text-lg font-semibold text-slate-800">No conversations</p>
              <p className="mt-2 text-sm">
                {loadError ||
                  (hasToken
                    ? 'You have no messages yet, or the server returned an empty list.'
                    : 'Sign in to load your conversations from the server.')}
              </p>
              {!hasToken ? (
                <Link to="/login" className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white">
                  Go to login
                </Link>
              ) : null}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-[1440px] flex-col gap-0 px-3 py-4 sm:h-[calc(100vh-4rem)] sm:px-5 sm:py-5 md:flex-row md:gap-5 md:px-6 md:py-6 lg:gap-6 lg:px-8">
        <aside
          className={`flex min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card md:w-[320px] md:shrink-0 lg:w-[340px] ${
            mobilePanel === 'chat' ? 'hidden min-h-0 md:flex' : 'min-h-0 flex-1 md:flex md:flex-none'
          }`}
          aria-label="Message threads"
        >
          <div className="border-b border-slate-100 px-4 py-4 sm:px-5 sm:py-5">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Messages</h2>
            <p className="mt-0.5 text-xs text-slate-500">Swap conversations in one place</p>
            <label className="relative mt-4 block">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                <IconSearch />
              </span>
              <input
                type="search"
                value={threadQuery}
                onChange={(e) => setThreadQuery(e.target.value)}
                placeholder="Search people or topics…"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </label>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {filteredThreads.map((t) => {
              const selected = t.id === activeId;
              const thumb = t.relatedProductId ? attachmentsByProductId[t.relatedProductId] : null;
              return (
                <li key={t.id} className="border-b border-slate-100 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => selectThread(t.id)}
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition sm:gap-4 sm:px-5 sm:py-4 ${
                      selected ? 'bg-accent/[0.06]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <ThreadAvatar
                      src={t.avatarSrc}
                      name={t.name}
                      profileTo={t.receiverId ? `/user-profile/${encodeURIComponent(t.receiverId)}` : undefined}
                    />
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate font-semibold text-slate-900">{t.name}</p>
                        <span className="shrink-0 text-[11px] font-medium text-slate-400">{t.time}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm leading-snug text-slate-600">{t.preview}</p>
                    </div>
                    {thumb ? (
                      <div className="hidden shrink-0 overflow-hidden rounded-lg ring-1 ring-slate-200/80 sm:block sm:h-12 sm:w-12">
                        <img src={thumb.imageSrc} alt="" className="h-full w-full object-cover" />
                      </div>
                    ) : null}
                    {t.unread && !selected ? (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" aria-label="Unread" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section
          className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card ${
            mobilePanel === 'list' ? 'hidden min-h-0 md:flex' : 'flex min-h-0'
          }`}
          aria-label={`Conversation with ${activeThread.name}`}
        >
          <header className="flex items-center gap-3 border-b border-slate-100 bg-white px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
            <button
              type="button"
              className="-ml-1 rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
              onClick={() => setMobilePanel('list')}
              aria-label="Back to messages"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <ThreadAvatar
              src={partnerAvatarSrc}
              name={activeThread.name}
              profileTo={
                activeThread.receiverId
                  ? `/user-profile/${encodeURIComponent(activeThread.receiverId)}`
                  : undefined
              }
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-slate-900">{activeThread.name}</p>
              <p className="mt-0.5 flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                Active on e-swap
              </p>
            </div>
            {relatedThumb ? (
              <Link
                to={`/product/${relatedThumb.productId}`}
                className="hidden shrink-0 overflow-hidden rounded-xl ring-1 ring-slate-200/80 transition hover:ring-accent/40 sm:block sm:h-14 sm:w-14"
                aria-label="Open listing"
              >
                <img src={relatedThumb.imageSrc} alt="" className="h-full w-full object-cover" />
              </Link>
            ) : null}
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-slate-50/50 to-white px-4 py-6 sm:px-6 sm:py-8">
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((msg) => {
                if (msg.divider) {
                  return (
                    <div key={msg.id} className="flex items-center gap-3 py-2">
                      <div className="h-px flex-1 bg-slate-200/90" />
                      <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {msg.divider}
                      </span>
                      <div className="h-px flex-1 bg-slate-200/90" />
                    </div>
                  );
                }

                const isMe = msg.from === 'me';
                return (
                  <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                    {!isMe ? (
                      <div className="hidden shrink-0 pt-1 sm:block">
                        {activeThread.receiverId ? (
                          <Link
                            to={`/user-profile/${encodeURIComponent(activeThread.receiverId)}`}
                            className="block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                            aria-label={`View ${activeThread.name}'s profile`}
                          >
                            <ThreadAvatar src={partnerAvatarSrc} name={activeThread.name} />
                          </Link>
                        ) : (
                          <ThreadAvatar src={partnerAvatarSrc} name={activeThread.name} />
                        )}
                      </div>
                    ) : (
                      <div className="hidden shrink-0 pt-1 sm:block">
                        <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-slate-200 ring-1 ring-accent/30">
                          {profilePhoto ? (
                            <img src={profilePhoto} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <svg className="h-5 w-5 text-slate-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                              <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
                              <path d="M4 20a8 8 0 0116 0H4z" />
                            </svg>
                          )}
                        </div>
                      </div>
                    )}
                    <div className={`max-w-[min(100%,28rem)] min-w-0 ${isMe ? 'text-right' : 'text-left'}`}>
                      <div
                        className={`inline-block w-full rounded-2xl px-4 py-3 text-left shadow-sm sm:px-5 sm:py-3.5 ${
                          isMe
                            ? 'rounded-br-md bg-accent text-white'
                            : 'rounded-bl-md border border-slate-200/90 bg-white text-slate-900'
                        }`}
                      >
                        {msg.productId ? (
                          <ProductAttachmentCard attachment={attachmentsByProductId[msg.productId]} />
                        ) : null}
                        {msg.text ? (
                          <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{msg.text}</p>
                        ) : null}
                        <div
                          className={`mt-2 flex items-center gap-2 text-[11px] ${
                            isMe ? 'justify-end text-white/85' : 'justify-start text-slate-400'
                          }`}
                        >
                          <span>{msg.time}</span>
                          {isMe ? (msg.read ? <ReadReceipt /> : <SentReceipt />) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <footer className="border-t border-slate-100 bg-white px-4 py-4 sm:px-6 sm:py-5">
            {replyProductId ? <ReplyToListingBar attachment={replyAttachment} onCancel={clearReplyParam} /> : null}
            <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-end sm:gap-3">
              <div className="relative flex min-h-[52px] min-w-0 flex-1 items-center rounded-2xl border border-slate-200 bg-slate-50/60 px-2 shadow-inner sm:min-h-[48px]">
                <button type="button" className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-white/80" aria-label="Emoji">
                  <IconSmile />
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Write your message…"
                  className="min-w-0 flex-1 border-0 bg-transparent py-3 text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-0"
                />
                <button type="button" className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-white/80" aria-label="Attach file">
                  <IconPaperclip />
                </button>
              </div>
              <button
                type="button"
                onClick={sendMessage}
                className="min-h-[52px] shrink-0 rounded-2xl bg-accent px-8 text-[15px] font-semibold text-white shadow-md shadow-slate-900/10 transition hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:min-h-[48px] sm:px-6"
              >
                Send
              </button>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}
