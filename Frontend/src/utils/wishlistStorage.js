const KEY = 'savedItems';

function normalizeWishlistId(id) {
  const value = String(id ?? '').trim();
  return value ? value : '';
}

function isValidWishlistId(id) {
  return Boolean(normalizeWishlistId(id));
}

export function getWishlistIds() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const ids = Array.isArray(parsed)
      ? parsed.map(normalizeWishlistId).filter(isValidWishlistId)
      : [];
    if (raw && ids.length !== (Array.isArray(parsed) ? parsed.length : 0)) {
      localStorage.setItem(KEY, JSON.stringify(ids));
    }
    return ids;
  } catch {
    return [];
  }
}

export function isProductInWishlist(productId) {
  if (!isValidWishlistId(productId)) return false;
  return getWishlistIds().includes(String(productId));
}

export function addProductToWishlist(productId) {
  const id = normalizeWishlistId(productId);
  if (!id) return;
  const ids = getWishlistIds();
  if (ids.includes(id)) return;
  ids.push(id);
  localStorage.setItem(KEY, JSON.stringify(ids));
}

export function removeProductFromWishlist(productId) {
  const id = normalizeWishlistId(productId);
  const ids = getWishlistIds().filter((x) => x !== id);
  localStorage.setItem(KEY, JSON.stringify(ids));
}

export function toggleWishlistProduct(productId, shouldSave) {
  if (!isValidWishlistId(productId)) return;
  if (shouldSave) addProductToWishlist(productId);
  else removeProductFromWishlist(productId);
}
