// import { getEcoswapApiBase } from './ecoswapCategoriesApi';
// import { getEcoswapUserIdFromStoredToken, getStoredAuthToken } from './ecoswapAuthApi';
import { resolveUserProfilePhoto } from './ecoswapProfileApi';
import {
  getStoredAuthToken,
  getEcoswapUserIdFromStoredToken,
} from "./ecoswapAuthApi";
const API = "http://localhost/ecoswap-api/api";

function authHeaders() {
  const t = getStoredAuthToken();
  const headers = { Accept: 'application/json' };
  if (t) {
    headers.Authorization = t.startsWith('Bearer ') ? t : `Bearer ${t}`;
  }
  return headers;
}

function authHeadersJson() {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

function resolveMediaUrl(fileName) {
  if (!fileName) return null;

  if (fileName.startsWith("http")) return fileName;

  return `${API.replace("/api", "")}/uploads/${fileName}`;
}

function formatTimeLabel(isoOrStr) {
  if (isoOrStr == null || isoOrStr === '') return '';
  try {
    const d = new Date(isoOrStr);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
  } catch {
    /* ignore */
  }
  return String(isoOrStr);
}

function parseApiError(raw, fallback) {
  if (!raw || !String(raw).trim()) return fallback;
  try {
    const data = JSON.parse(raw);
    const msg = data?.message ?? data?.Message;
    if (msg && String(msg).trim()) return String(msg).trim();
  } catch {
    if (!String(raw).trim().startsWith('{')) return String(raw).trim();
  }
  return fallback;
}

function normalizeUiMessage(m, i, currentUserId) {
  const senderId = String(m.senderId ?? m.SenderId ?? m.fromUserId ?? m.FromUserId ?? '');
  const mine =
    m.isMine === true ||
    m.fromMe === true ||
    m.from === 'me' ||
    m.isFromCurrentUser === true ||
    (currentUserId && senderId && senderId.toLowerCase() === String(currentUserId).toLowerCase());
  const from = mine ? 'me' : 'them';
  const readFlag = m.isRead ?? m.read ?? m.IsRead;
  const read = readFlag === true || String(readFlag).toLowerCase() === 'true';
  return {
    id: String(m.id ?? m.messageId ?? m.Id ?? `m-${i}-${Date.now()}`),
    from,
    time: formatTimeLabel(m.sentAt ?? m.createdAt ?? m.CreatedAt ?? m.timestamp ?? m.time) || '',
    text: m.content ?? m.text ?? m.message ?? m.Content ?? '',
    read,
    ...(m.productId ? { productId: String(m.productId) } : {}),
  };
}

function normalizeMessages(list, currentUserId) {
  if (!Array.isArray(list)) return [];
  return list.map((m, i) => normalizeUiMessage(m, i, currentUserId));
}

/**
 * Normalize one conversation row from GET /api/Chat/my-conversations
 * (Swagger does not document shape — supports common property names.)
 */
export function normalizeConversation(row, idx = 0) {
  if (!row || typeof row !== 'object') return null;
  const id = String(
    row.conversationId ?? row.id ?? row.chatId ?? row.threadId ?? row.conversationID ?? `conv-${idx}`
  );
  const receiverId = String(
    row.receiverId ??
      row.participantId ??
      row.otherUserId ??
      row.userId ??
      row.partnerId ??
      row.contactUserId ??
      row.withUserId ??
      ''
  );
  const name =
    row.participantName ??
    row.otherUserName ??
    row.name ??
    row.displayName ??
    row.userName ??
    row.title ??
    'User';
  const preview =
    row.lastMessage ??
    row.lastMessageContent ??
    row.LastMessageContent ??
    row.preview ??
    row.snippet ??
    row.content ??
    '';
  const timeRaw =
    row.lastMessageTime ??
    row.LastMessageTime ??
    row.lastMessageAt ??
    row.updatedAt ??
    row.lastActivityAt ??
    row.createdAt;
  const time = formatTimeLabel(timeRaw);
  const avatarSrc =
    resolveUserProfilePhoto(receiverId) ||
    resolveMediaUrl(
      row.participantImage ?? row.avatarUrl ?? row.imageUrl ?? row.photoUrl ?? null
    );
  const relatedProductId = row.relatedProductId ?? row.productId ?? row.itemId ?? null;
  const currentUserId = getEcoswapUserIdFromStoredToken();
  const messages = normalizeMessages(
    row.messages ?? row.messageList ?? row.items ?? [],
    currentUserId
  );

  return {
    id,
    receiverId: receiverId || id,
    name,
    preview,
    time,
    unread: !!(row.unreadCount > 0) || !!row.hasUnread || row.unread === true,
    avatarSrc,
    relatedProductId: relatedProductId ? String(relatedProductId) : null,
    messages,
  };
}

function unwrapConversationsPayload(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  return (
    data.conversations ??
    data.items ??
    data.data ??
    data.results ??
    data.value ??
    []
  );
}

/**
 * @returns {Promise<Array<ReturnType<typeof normalizeConversation>>>}
 
 * POST /api/Chat/direct — DirectMessageDto { receiverId, content }
 */
export async function fetchMyConversations() {
  
     const user = JSON.parse(localStorage.getItem("ecoswap_user"));
console.log("Current user:", user);

const res = await fetch(
  `${API}/get_conversations.php?user_id=${user.id}`
);


  if (res.status === 401) return [];

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(parseApiError(text, `Conversations failed: ${res.status}`));
  }

  const data = await res.json().catch(() => []);

  const rows = unwrapConversationsPayload(data);

  return rows
    .map((row, i) => normalizeConversation(row, i))
    .filter(Boolean);
}

/** Build a local thread row before the server creates a conversation. */
export function buildPendingConversation({ receiverId, name = 'User', relatedProductId = null }) {
  const rid = String(receiverId ?? '');
  return {
    id: `pending:${rid}`,
    receiverId: rid,
    name: name || 'User',
    preview: '',
    time: '',
    unread: false,
    avatarSrc: null,
    relatedProductId: relatedProductId ? String(relatedProductId) : null,
    messages: [],
    pending: true,
  };
}

export function isPendingConversationId(id) {
  return String(id ?? '').startsWith('pending:');
}

export function receiverIdFromPendingConversationId(id) {
  const s = String(id ?? '');
  return s.startsWith('pending:') ? s.slice('pending:'.length) : '';
}

/** GET /api/Chat/conversation/{conversationId}/messages */
export async function fetchConversationMessages(conversationId) {

  const currentUser = JSON.parse(localStorage.getItem("ecoswap_user"));

  const res = await fetch(
    `${API}/get_messages.php?conversation_id=${conversationId}`,
    {
      method: "GET",
      headers: authHeaders(),
    }
  );

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(parseApiError(text, `Messages failed (${res.status})`));
  }

  const data = await res.json();

  return data.map((m, i) => ({
    id: String(m.id),

    from:
      Number(m.senderId) === Number(currentUser.id)
        ? "me"
        : "them",

    text: m.content || "",

    time: formatTimeLabel(m.createdAt),

    read: Boolean(m.isRead),

    ...(m.productId != null
      ? { productId: String(m.productId) }
      : {}),
  }));
}
/** PUT /api/Chat/conversation/{conversationId}/read */
export async function markConversationAsRead(conversationId) {
  const res = await fetch(`${API}/mark_read.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      conversation_id: conversationId,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
    parseApiError(text, `Mark read failed (${res.status})`)
);
  }

  return await res.json();
}
