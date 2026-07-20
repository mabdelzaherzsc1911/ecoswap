const ITEM_OWNER_KEY = 'ecoswap_item_owner_ids';
const NAME_TO_USER_KEY = 'ecoswap_owner_name_to_user_id';
const USER_ID_TO_NAME_KEY = 'ecoswap_user_id_to_display_name';

export function getItemOwnerCache() {
  try {
    return JSON.parse(localStorage.getItem(ITEM_OWNER_KEY) || '{}');
  } catch {
    return {};
  }
}

export function getOwnerNameToUserIdMap() {
  try {
    return JSON.parse(localStorage.getItem(NAME_TO_USER_KEY) || '{}');
  } catch {
    return {};
  }
}

export function cacheItemOwner(productId, userId) {
  if (!productId || !userId) return;
  const cache = getItemOwnerCache();
  cache[String(productId)] = String(userId);
  localStorage.setItem(ITEM_OWNER_KEY, JSON.stringify(cache));
}

function getUserIdToDisplayNameMap() {
  try {
    return JSON.parse(localStorage.getItem(USER_ID_TO_NAME_KEY) || '{}');
  } catch {
    return {};
  }
}

export function cacheUserDisplayName(userId, displayName) {
  if (!userId || !displayName) return;
  const name = String(displayName).trim();
  if (!name) return;
  const map = getOwnerNameToUserIdMap();
  map[name.toLowerCase()] = String(userId);
  localStorage.setItem(NAME_TO_USER_KEY, JSON.stringify(map));
  const idMap = getUserIdToDisplayNameMap();
  idMap[String(userId)] = name;
  localStorage.setItem(USER_ID_TO_NAME_KEY, JSON.stringify(idMap));
}

export function lookupUserDisplayName(userId) {
  if (!userId) return null;
  const map = getUserIdToDisplayNameMap();
  return map[String(userId)] || null;
}

export function cacheItemsForUser(userId, items) {
  if (!userId || !Array.isArray(items)) return;
  const cache = getItemOwnerCache();
  items.forEach((item) => {
    if (item?.id) cache[String(item.id)] = String(userId);
  });
  localStorage.setItem(ITEM_OWNER_KEY, JSON.stringify(cache));
}

export function lookupUserIdByOwnerName(ownerName) {
  const key = String(ownerName ?? '').trim().toLowerCase();
  if (!key) return null;
  const map = getOwnerNameToUserIdMap();
  return map[key] ? String(map[key]) : null;
}

export function lookupOwnerUserIdForProduct(productId) {
  if (!productId) return null;
  const cache = getItemOwnerCache();
  return cache[String(productId)] ? String(cache[String(productId)]) : null;
}
