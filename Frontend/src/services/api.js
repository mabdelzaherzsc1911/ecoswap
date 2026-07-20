/**
 * App data layer — maps UI to EccoSwap API (Swagger).
 * https://eccoswap.runasp.net/swagger/index.html
 */

import {
    fetchConversationMessages,
    fetchMyConversations,
    markConversationAsRead,
    buildPendingConversation,
    receiverIdFromPendingConversationId,
    isPendingConversationId,
} from "./ecoswapChatApi";


import { fetchCurrentUser, getEcoswapUserIdFromStoredToken } from './ecoswapAuthApi';
import {
  fetchAvailableItems,
  fetchMyItems,
  fetchUserItems,
  fetchItemById,
  isItemAvailableForSwap,
  isLikelyUuid,
} from "./ecoswapItemsApi";
import { fetchIncomingSwapRequests, fetchSwapHistory } from './ecoswapSwapApi';
import {
  dismissNotification,
  clearAllDismissedNotifications,
  getStoredChatNotifications,
  recordChatNotification,
  isNotificationDismissed,
} from '../utils/notificationsStore';
import { resolveUserProfilePhoto } from './ecoswapProfileApi';
import { fetchProducts } from './productsApi';
import {
  cacheItemOwner,
  cacheItemsForUser,
  cacheUserDisplayName,
  lookupOwnerUserIdForProduct,
  lookupUserDisplayName,
  lookupUserIdByOwnerName,
} from '../utils/itemOwnerCache';
const API = "http://localhost/ecoswap-api/api";
function mapUserListingForUi(item) {
  if (!item) return null;
  const images = item.images?.length ? item.images : item.image ? [item.image] : [];
  const imageSrc = item.image || images[0] || '';
  return {
    ...item,
    title: item.title || item.name || '',
    name: item.title || item.name || '',
    images,
    image: imageSrc,
    imageSrc,
  };
}

function resolveUserAvatarSrc(userId) {
  return resolveUserProfilePhoto(userId);
}
export async function postDirectMessage(receiverId, content, productId = null) {
    const user = JSON.parse(localStorage.getItem("ecoswap_user"));

    console.log("Current User:", user);

    const body = {
        sender_id: Number(user.id),
        receiver_id: Number(receiverId),
        item_id: productId ? Number(productId) : null,
        message: String(content).trim(),
    };

    console.log("Sending to:");
    console.log(`${API}/send_message.php`);
    console.log(body);

    const res = await fetch(`${API}/send_message.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        body: JSON.stringify(body),
    });

    const raw = await res.text();

    console.log("Status:", res.status);
    console.log("Raw Response:", raw);

    try {
        return JSON.parse(raw);
    } catch (e) {
        throw new Error("Invalid JSON returned:\n" + raw);
    }
}
export async function getUserById(userId = 'me') {
  if (userId === 'me') {
    const apiUser = await fetchCurrentUser();
    const uid = getEcoswapUserIdFromStoredToken();
    let items = [];
    try {
      items = await fetchMyItems();
    } catch {
      items = [];
    }
    if (apiUser) {
      const dn = apiUser.displayName ?? apiUser.DisplayName ?? 'Member';
      const em = apiUser.email ?? apiUser.Email ?? '';
      if (uid && dn) cacheUserDisplayName(uid, dn);
      return {
        id: uid || 'me',
        userName: dn,
        fullName: dn,
        email: em,
        bio: 'EcoSwap member.',
        avatarSrc: resolveUserAvatarSrc(uid),
      };
    }
    
    return null;
  }
  if (isLikelyUuid(userId)) {
    try {
      const items = await fetchUserItems(userId);
      const fromItems =
        items.find((i) => i.ownerName)?.ownerName || items[0]?.ownerName || '';
      const cachedName = lookupUserDisplayName(userId);
      const name = cachedName || fromItems || 'Member';
      cacheItemsForUser(userId, items);
      if (name && name !== 'Member') cacheUserDisplayName(userId, name);
      return {
        id: userId,
        userName: name,
        fullName: name,
        bio: '',
        avatarSrc: resolveUserAvatarSrc(userId),
      };
    } catch {
      const cachedName = lookupUserDisplayName(userId);
      return {
        id: userId,
        userName: cachedName || 'Member',
        fullName: cachedName || 'Member',
        bio: '',
        avatarSrc: resolveUserProfilePhoto(userId),
      };
    }
  }
  return null;
}

export async function getUserProducts(userId = 'me') {
  let rows = [];
  if (userId === 'me') {
    try {
      rows = await fetchMyItems();
    } catch {
      rows = [];
    }
  } else if (userId && isLikelyUuid(userId)) {
    try {
      rows = await fetchUserItems(String(userId));
    } catch {
      rows = [];
    }
  }
  return rows.map(mapUserListingForUi).filter(Boolean);
}

export async function getUserStats() {
  const uid = getEcoswapUserIdFromStoredToken();
  let listed = 0;
  let swaps = 0;
  let messages = 0;
  let avgRating = '—';
  if (uid) {
    let items = [];
    try {
      items = await fetchUserItems(uid);
      listed = items.length;
    } catch {
      listed = 0;
    }
    try {
      const history = await fetchSwapHistory();
      swaps = (history || []).filter((h) => {
        const s = String(h.status ?? '').toLowerCase();
        return s === 'accepted' || s === 'delivered' || s === 'completed';
      }).length;
    } catch {
      swaps = 0;
    }
    try {
      const convs = await fetchMyConversations();
      messages = convs.length;
    } catch {
      messages = 0;
    }
    const perfScores = items
      .map((i) => parseFloat(String(i.swapPerformance ?? '').replace(/[^\d.]/g, '')))
      .filter((n) => !Number.isNaN(n) && n > 0);
    if (perfScores.length) {
      avgRating = (perfScores.reduce((a, b) => a + b, 0) / perfScores.length).toFixed(1);
    } else if (swaps > 0) {
      avgRating = '5.0';
    } else {
      avgRating = 'New';
    }
  }
  return [
    { value: String(listed), label: 'Items Listed' },
    { value: String(swaps), label: 'Successful Swaps' },
    { value: avgRating, label: 'Average Rating' },
    { value: String(messages), label: 'Messages' },
  ];
}

export async function getProducts(opts = {}) {
  return fetchAvailableItems({
    sort: opts.sort,
    search: opts.search,
    categoryId: opts.categoryId,
    buyerEmail: opts.buyerEmail,
    pageIndex: opts.pageIndex ?? 1,
    pageSize: opts.pageSize ?? 60,
  });
}

export async function getProductsByIds(ids) {
  const unique = [...new Set((ids || []).map(String).filter(Boolean))];
  if (!unique.length) return [];

  const uuidIds = unique.filter((id) => isLikelyUuid(id));
  const nonUuidIds = unique.filter((id) => !isLikelyUuid(id));

  const rows = [];

  if (uuidIds.length) {
    const uuidRows = await Promise.all(
      uuidIds.map(async (id) => {
        try {
          return await fetchItemById(id);
        } catch {
          return null;
        }
      })
    );
    rows.push(...uuidRows.filter(Boolean));
  }

  if (nonUuidIds.length) {
    try {
      const allProducts = await fetchProducts();
      const index = new Map((allProducts || []).map((item) => [String(item.id), item]));
      nonUuidIds.forEach((id) => {
        const match = index.get(String(id));
        if (match) rows.push(match);
      });
    } catch {
      // ignore and return whatever was loaded from the legacy API path
    }
  }

  return rows;
}
export async function updateItemPhp(id, payload) {

    const fd = new FormData();

    fd.append("id", id);
    fd.append("title", payload.title);
    fd.append("category", payload.category);
    fd.append("swapPerformance", payload.swapPerformance);
    fd.append("location", payload.location);
    fd.append("condition", payload.condition);
    fd.append("description", payload.description);

    if (payload.imageFiles?.length > 0) {
        fd.append("image", payload.imageFiles[0]);
    }

    const res = await fetch(
        "http://localhost/ecoswap-api/api/update_item.php",
        {
            method: "POST",
            body: fd,
        }
    );

    return await res.json();
}
async function buildApiProductDetail(productId) {
  const row = await fetchMyItems(productId);
  const ownerUserId = await resolveOwnerUserIdForProduct(productId, row.ownerName);
  let pool = [];
  try {
    const pagination = await fetchAvailableItems({ pageIndex: 1, pageSize: 48 });
    pool = pagination.products || [];
  } catch {
    pool = [];
  }
  const cat = (row.categoryName || row.category || '').toLowerCase();
  let suggestedRaw = pool.filter(
    (p) =>
      p &&
      String(p.id) !== String(row.id) &&
      cat &&
      (p.categoryName || p.category || '').toLowerCase() === cat
  );
  if (suggestedRaw.length < 2) {
    suggestedRaw = pool.filter((p) => p && String(p.id) !== String(row.id)).slice(0, 12);
  }
  const suggested = suggestedRaw.slice(0, 8).map((p) => ({
    id: p.id,
    title: p.title || p.name,
    condition: p.condition || '',
    imageSrc: (p.images && p.images[0]) || p.image || '',
    description: (p.description || '').slice(0, 160),
    category: p.categoryName || p.category || '',
  }));

  const gallery =
    row.images?.length ? row.images : row.image ? [row.image] : [];

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.categoryName || row.category,
    condition: row.condition,
    location: row.location,
    tradeType: 'Swap',
    ownerName: row.ownerName || row.owner?.name || '',
    ownerUserId: ownerUserId || null,
    isAvailable: isItemAvailableForSwap(row),
    gallery,
    suggested,
  };
}

export async function getProductById(productId) {
  if (!isLikelyUuid(productId)) {
    try {
      const allProducts = await fetchProducts();
      const match = (allProducts || []).find((item) => String(item.id) === String(productId));
      if (!match) throw new Error('Product not found.');
      return {
        id: match.id,
        title: match.title || match.name || '',
        description: match.description || '',
        category: match.categoryName || match.category || '',
        condition: match.condition || '',
        location: match.location || '',
        tradeType: 'Swap',
        ownerName: match.ownerName || match.owner?.name || '',
        ownerUserId: match.ownerUserId || match.owner?.id || null,
        isAvailable: match.isAvailable ?? match.IsAvailable ?? true,
        gallery: Array.isArray(match.images) ? match.images : match.image ? [match.image] : [],
        suggested: [],
      };
    } catch {
      throw new Error('Product not found.');
    }
  }
  return buildApiProductDetail(productId);
}

export async function getSuggestedProducts(productId, suggested, dismissedIds = new Set()) {
  const dismissed = dismissedIds instanceof Set ? dismissedIds : new Set(dismissedIds);
  const list = Array.isArray(suggested) ? suggested : [];
  return list.filter((item) => item.id !== productId && !dismissed.has(item.id)).slice(0, 8);
}

export async function getChatThreads() {
  const rows = await fetchMyConversations();
  return rows.map((t) => ({
    ...t,
    avatarSrc: resolveUserProfilePhoto(t.receiverId) || t.avatarSrc || '',
  }));
}

export async function getThreadMessages(threadId) {
  if (threadId && isLikelyUuid(threadId)) {
    return fetchConversationMessages(threadId);
  }
  return [];
}

export async function sendThreadMessage({ threadId, text, productId, receiverId, recipientName }) {
  const rid = receiverId
    ? String(receiverId)
    : isPendingConversationId(threadId)
    ? receiverIdFromPendingConversationId(threadId)
    : '';

  if (!rid) {
    throw new Error('Cannot send: missing recipient.');
  }

  await postDirectMessage(
    rid,
    text ?? '',
    productId
);

  let resolvedThreadId = threadId;
  if (!threadId || isPendingConversationId(threadId) || !isLikelyUuid(threadId)) {
    const threads = await fetchMyConversations();
    const match =
      threads.find((t) => String(t.receiverId).toLowerCase() === rid.toLowerCase()) ?? threads[0];
    if (match?.id) resolvedThreadId = match.id;
  }

  if (resolvedThreadId && isLikelyUuid(resolvedThreadId)) {
    try {
      await markConversationAsRead(resolvedThreadId);
    } catch {
      /* non-fatal */
    }
    const messages = await fetchConversationMessages(resolvedThreadId);
    const last = messages[messages.length - 1];
    if (last) {
      return { threadId: resolvedThreadId, message: last, messages };
    }
  }

  return {
    threadId: resolvedThreadId,
    message: {
      id: `local-${Date.now()}`,
      from: 'me',
      time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      text: text ?? '',
      read: false,
      ...(productId ? { productId: String(productId) } : {}),
    },
  };
}

export async function getChatAttachment(productId) {
  if (!productId) return null;

  try {
    const item = await fetchItemById(productId);

    return {
      productId: item.id,
      title: item.title,
      imageSrc: item.image,
      condition: item.condition,
      category: item.category,
      description: item.description,
    };
  } catch (e) {
    console.log(e);
    return null;
  }
}
export async function getAllNotifications() {

    const user = JSON.parse(localStorage.getItem("ecoswap_user"));

    if (!user || !user.id) {
        return [];
    }

    const response = await fetch(
        `${API}/get_notifications.php?user_id=${user.id}`
    );

    const data = await response.json();

    if (!data.success) {
        throw new Error(data.message || "Failed to load notifications");
    }

    return data.notifications;
}
export async function dismissSwapNotification(id) {
  const form = new FormData();
  form.append("id", id);

  const res = await fetch(`${API}/delete_notification.php`, {
    method: "POST",
    body: form,
  });

  const text = await res.text();
  console.log(text);

  return JSON.parse(text);
} 
export async function clearDismissedSwapNotifications(userId) {

    const user =
        userId ??
        JSON.parse(localStorage.getItem("ecoswap_user"))?.id;

    const form = new FormData();

    form.append("user_id", user);

    const res = await fetch(
        `${API}/delete_all_notifications.php`,
        {
            method: "POST",
            body: form
        }
    );

    return await res.json();
}
async function syncIncomingChatNotifications() {
  const meId = getEcoswapUserIdFromStoredToken();
  if (!meId) return;

  try {
    const threads = await fetchMyConversations();
    for (const t of threads.slice(0, 25)) {
      if (!t?.id) continue;

      if (t.unread && t.preview) {
        recordChatNotification({
          title: 'New message',
          message: `${t.name || 'Someone'}: ${String(t.preview).slice(0, 120)}`,
          link: `/user-chat/${encodeURIComponent(t.receiverId || ridFallback(t))}`,
          recipientId: t.receiverId || null,
          conversationId: isLikelyUuid(t.id) ? t.id : null,
          dedupeKey: `in-preview-${t.id}-${t.preview}`,
        });
      }

      if (!isLikelyUuid(t.id)) continue;
      try {
        const msgs = await fetchConversationMessages(t.id);
        const unread = msgs.filter((m) => m.from === 'them' && m.read === false);
        for (const m of unread.slice(-5)) {
          recordChatNotification({
            title: 'New message',
            message: `${t.name || 'Someone'}: ${String(m.text || '').slice(0, 120)}`,
            link: `/user-chat/${encodeURIComponent(t.receiverId || ridFallback(t))}`,
            recipientId: t.receiverId || null,
            conversationId: t.id,
            dedupeKey: `in-${t.id}-${m.id || m.text}`,
          });
        }
      } catch {
        /* skip thread */
      }
    }
  } catch {
    /* non-fatal */
  }
}

function ridFallback(thread) {
  return thread?.receiverId || thread?.otherUserId || '';
}
export async function getSwapHistoryPhp() {

    const user = JSON.parse(localStorage.getItem("ecoswap_user"));

    const res = await fetch(
        `${API}/get_swap_history.php?user_id=${user.id}`
    );

    const data = await res.json();

    if (!data.success) {
        throw new Error(data.message);
    }

    return data.history;
}
export async function cancelSwapPhp(id) {

    const res = await fetch(
        `${API}/cancel_swap.php`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ id }),
        }
    );

    const data = await res.json();

    if (!data.success) {
        throw new Error(data.message);
    }

    return data;
}
/** Incoming swap requests shown as notifications. */
export async function getSwapRequestNotifications() {
  const rows = await fetchIncomingSwapRequests();

  return rows
    .filter((r) => (r.status || '').toLowerCase() === 'pending')
    .filter((r) => !isNotificationDismissed(String(r.id)))
    .map((r) => ({
      id: String(r.id),
      swapId: String(r.id),
      type: 'swap-incoming',
      title: 'New swap request',
      message: `${r.swapProduct?.owner?.name || r.swapProduct?.ownerName || 'Someone'} offered "${r.selectedProduct?.name || 'an item'}" for your "${r.swapProduct?.name || 'listing'}"`,
      date: r.createdAt || new Date().toISOString(),
      requesterId: r.requesterId,
    }));
}

/** Swap + chat notifications merged for the bell icon and notifications page. */

export async function getPendingNotificationCount() {

    const user = JSON.parse(localStorage.getItem("ecoswap_user"));

    const res = await fetch(
        `${API}/get_notification_count.php?user_id=${user.id}`
    );

    const data = await res.json();

    return data.count;
}

export async function getPendingSwapNotificationCount() {
  return getPendingNotificationCount();
}

/** Build local owner directory from chats, swaps, and known user listings. */
export async function bootstrapOwnerDirectoryFromApi() {
  const meId = getEcoswapUserIdFromStoredToken();
  if (meId) {
    try {
      const mine = await fetchMyItems();
      cacheItemsForUser(meId, mine);
      const me = await fetchCurrentUser();
      const dn = me?.displayName ?? me?.DisplayName ?? '';
      if (dn) cacheUserDisplayName(meId, dn);
    } catch {
      /* non-fatal */
    }
  }

  try {
    const threads = await fetchMyConversations();
    threads.forEach((t) => {
      if (t.receiverId && t.name) cacheUserDisplayName(t.receiverId, t.name);
    });

    const partnerIds = [
      ...new Set(threads.map((t) => t.receiverId).filter((id) => id && isLikelyUuid(id))),
    ];
    await Promise.all(
      partnerIds.map(async (uid) => {
        try {
          const items = await fetchUserItems(uid);
          cacheItemsForUser(uid, items);
        } catch {
          /* skip partner */
        }
      })
    );
  } catch {
    /* non-fatal */
  }

  try {
    const incoming = await fetchIncomingSwapRequests();
    incoming.forEach((r) => {
      const requesterId = r.requesterId ?? r.swapProduct?.owner?.id;
      const requesterName =
        r.requesterName ??
        r.swapProduct?.owner?.name ??
        r.swapProduct?.ownerName;
      if (requesterId && requesterName) {
        cacheUserDisplayName(requesterId, requesterName);
      }
    });
  } catch {
    /* non-fatal */
  }
}

/** Resolve item owner user id for chat (cache → name map → chat partners → item scan). */
export async function resolveOwnerUserIdForProduct(productId, ownerName = '') {
  if (!productId || !isLikelyUuid(productId)) return null;

  const cached = lookupOwnerUserIdForProduct(productId);
  if (cached) return cached;

  const name = String(ownerName ?? '').trim();
  if (name) {
    const byName = lookupUserIdByOwnerName(name);
    if (byName) {
      cacheItemOwner(productId, byName);
      return byName;
    }

    const meId = getEcoswapUserIdFromStoredToken();
    if (meId) {
      try {
        const me = await fetchCurrentUser();
        const dn = me?.displayName ?? me?.DisplayName ?? '';
        if (dn && dn.toLowerCase() === name.toLowerCase()) {
          cacheItemOwner(productId, meId);
          return meId;
        }
      } catch {
        /* non-fatal */
      }
    }
  }

  await bootstrapOwnerDirectoryFromApi();

  const afterBootstrap = lookupOwnerUserIdForProduct(productId);
  if (afterBootstrap) return afterBootstrap;

  if (name) {
    const byName = lookupUserIdByOwnerName(name);
    if (byName) {
      cacheItemOwner(productId, byName);
      return byName;
    }

    try {
      const threads = await fetchMyConversations();
      const match = threads.find(
        (t) => String(t.name || '').trim().toLowerCase() === name.toLowerCase()
      );
      if (match?.receiverId) {
        cacheUserDisplayName(match.receiverId, name);
        cacheItemOwner(productId, match.receiverId);
        return String(match.receiverId);
      }
    } catch {
      /* non-fatal */
    }
  }

  return null;
}

/** @deprecated Use resolveOwnerUserIdForProduct */
export async function resolveChatRecipientUserId({ userId, ownerName, productId }) {
  if (userId && isLikelyUuid(userId)) return String(userId);
  if (productId && isLikelyUuid(productId)) {
    const fromProduct = await resolveOwnerUserIdForProduct(productId, ownerName);
    if (fromProduct) return fromProduct;
  }
  const byName = lookupUserIdByOwnerName(ownerName);
  if (byName) return byName;
  if (ownerName) {
    try {
      const threads = await fetchMyConversations();
      const match = threads.find(
        (t) => String(t.name || '').trim().toLowerCase() === String(ownerName).trim().toLowerCase()
      );
      if (match?.receiverId) return String(match.receiverId);
    } catch {
      /* non-fatal */
    }
  }
  return null;
}
//notification

