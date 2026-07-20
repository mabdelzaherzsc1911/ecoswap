const CHAT_NOTIF_KEY = 'ecoswap_chat_notifications';
const DISMISSED_ALL_KEY = 'ecoswap_dismissed_notification_ids';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const NOTIFICATIONS_UPDATED = 'ecoswap-notifications-updated';

export function notifyNotificationsUpdated() {
  window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED));
}

function getDismissedSet() {
  const swap = readJson('dismissedSwapNotifIds', []);
  const all = readJson(DISMISSED_ALL_KEY, []);
  return new Set([...swap, ...all].map(String));
}

export function dismissNotification(id) {
  const dismissed = [...getDismissedSet(), String(id)];
  writeJson(DISMISSED_ALL_KEY, dismissed);
  notifyNotificationsUpdated();
}

export function clearAllDismissedNotifications() {
  localStorage.removeItem(DISMISSED_ALL_KEY);
  localStorage.removeItem('dismissedSwapNotifIds');
  notifyNotificationsUpdated();
}

export function readChatNotifications() {
  return readJson(CHAT_NOTIF_KEY, []);
}

export function recordChatNotification({ title, message, link, recipientId, conversationId, dedupeKey }) {
  const list = readChatNotifications();
  if (dedupeKey && list.some((n) => n.dedupeKey === dedupeKey)) return null;
  const entry = {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: 'chat',
    title: title || 'Chat',
    message: message || '',
    date: new Date().toISOString(),
    link: link || (recipientId ? `/user-chat/${recipientId}` : '/user-chat'),
    conversationId: conversationId || null,
    recipientId: recipientId || null,
    dedupeKey: dedupeKey || null,
  };
  writeJson(CHAT_NOTIF_KEY, [entry, ...list].slice(0, 40));
  notifyNotificationsUpdated();
  return entry;
}

export function getStoredChatNotifications() {
  const dismissed = getDismissedSet();
  return readChatNotifications().filter((n) => !dismissed.has(String(n.id)));
}

export function isNotificationDismissed(id) {
  return getDismissedSet().has(String(id));
}
