import { getEcoswapUserIdFromStoredToken } from '../services/ecoswapAuthApi';

const STORAGE_KEY = 'ecoswap_profile_avatars';
export const PROFILE_AVATAR_UPDATED = 'ecoswap-avatar-updated';

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(map) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export function getProfileAvatarSrc(userId) {
  const id = userId != null ? String(userId).trim() : '';
  if (!id) return '';
  return readAll()[id] || '';
}

export function getMyProfileAvatarSrc() {
  return getProfileAvatarSrc(getEcoswapUserIdFromStoredToken());
}

function notifyAvatarUpdated(userId) {
  window.dispatchEvent(new CustomEvent(PROFILE_AVATAR_UPDATED, { detail: { userId: String(userId) } }));
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.readAsDataURL(file);
  });
}

function resizeDataUrl(dataUrl, maxSize = 400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not process the image.'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Invalid image file.'));
    img.src = dataUrl;
  });
}

/** Save a profile photo for the current user (stored locally, synced across pages). */
export async function setMyProfileAvatarFromFile(file) {
  const userId = getEcoswapUserIdFromStoredToken();
  if (!userId) throw new Error('Sign in first to set a profile photo.');
  if (!file || !String(file.type || '').startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, etc.).');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Image is too large. Please pick a file under 8 MB.');
  }
  const dataUrl = await loadImageFromFile(file);
  const resized = await resizeDataUrl(dataUrl);
  const all = readAll();
  all[String(userId)] = resized;
  writeAll(all);
  notifyAvatarUpdated(userId);
  return resized;
}

export function clearMyProfileAvatar() {
  const userId = getEcoswapUserIdFromStoredToken();
  if (!userId) return;
  const all = readAll();
  delete all[String(userId)];
  writeAll(all);
  notifyAvatarUpdated(userId);
}
