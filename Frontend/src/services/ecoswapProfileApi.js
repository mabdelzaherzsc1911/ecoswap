/**
 * Profile photos — API has no dedicated avatar endpoint yet.
 * Uploaded photos are stored per user id (local) and read wherever the UI needs them.
 */

import { getEcoswapUserIdFromStoredToken } from "./ecoswapAuthApi";

import {
    getProfileAvatarSrc,
    setMyProfileAvatarFromFile,
} from "../utils/profileAvatarStorage";

const API = "http://localhost/ecoswap-api/api";
function resolveRemotePhotoUrl(fileName) {
  if (!fileName) return "";

  if (fileName.startsWith("http")) return fileName;

  return `http://localhost/ecoswap-api/uploads/${fileName}`;
}

/** Read optional image fields if the backend adds them later. */
export function extractProfilePhotoFromApiUser(apiUser) {
  if (!apiUser || typeof apiUser !== 'object') return '';
  const raw =
    apiUser.profileImageUrl ??
    apiUser.ProfileImageUrl ??
    apiUser.profileImage ??
    apiUser.ProfileImage ??
    apiUser.imageUrl ??
    apiUser.ImageUrl ??
    apiUser.avatarUrl ??
    apiUser.AvatarUrl ??
    apiUser.photoUrl ??
    apiUser.PhotoUrl ??
    null;
  return resolveRemotePhotoUrl(raw);
}

/** Profile photo for a user — never falls back to product listing images. */
export function resolveUserProfilePhoto(userId) {
  const id = userId != null ? String(userId).trim() : '';
  if (!id) return '';
  return getProfileAvatarSrc(id) || '';
}

export async function fetchMyProfilePhoto() {
  const userId = getEcoswapUserIdFromStoredToken();

  if (!userId) return "";

  const local = resolveUserProfilePhoto(userId);

  return local;
}

export async function fetchUserProfilePhoto(userId) {
  return resolveUserProfilePhoto(userId);
}


/** Save profile photo (API when available, otherwise local per-user storage). */
export async function uploadMyProfilePhoto(file) {
  const user = JSON.parse(localStorage.getItem("ecoswap_user"));

  const fd = new FormData();
  fd.append("user_id", user.id);
  fd.append("image", file);

  const res = await fetch(`${API}/upload_profile_photo.php`, {
    method: "POST",
    body: fd,
  });

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.message);
  }
const imageUrl = resolveRemotePhotoUrl(data.image);

localStorage.setItem(
  `profile_avatar_${user.id}`,
  imageUrl
);

return imageUrl;
}
