/**
 * Auth API — PHP backend.
 */

export const ECOSWAP_TOKEN_KEY = 'ecoswap_token';
export const ECOSWAP_USER_KEY = 'ecoswap_user';

function parseJsonSafe(raw) {
  if (!raw || !String(raw).trim()) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function collectAuthErrorLines(data) {
  const errors = data?.errors ?? data?.Errors;
  if (Array.isArray(errors) && errors.length) return errors.map(String).filter(Boolean);
  if (errors && typeof errors === 'object') {
    return Object.values(errors).flat().map(String).filter(Boolean);
  }
  return [];
}

export function parseAuthApiError(data, raw, fallback) {
  if (!data || typeof data !== 'object') {
    return raw && String(raw).trim() && !String(raw).trim().startsWith('{')
      ? String(raw).trim()
      : fallback;
  }
  const detailLines = collectAuthErrorLines(data);
  if (detailLines.length) return detailLines.join(' ');
  const msg = data.message ?? data.Message ?? data.title ?? data.Title;
  if (msg && String(msg).trim()) return String(msg).trim();
  return fallback;
}

function extractToken(data) {
  if (!data || typeof data !== 'object') return null;
  return data.token ?? data.Token ?? data.accessToken ?? data.access_token ?? null;
}

/**
 * Normalize a user DTO coming back from the server.
 * Returns null (instead of an "empty" object) when the payload has nothing
 * usable — this is what lets callers tell "no data" apart from "valid but empty".
 */
function normalizeUserDto(data) {
  if (!data || typeof data !== 'object') return null;

  const id = String(data.id ?? data.Id ?? '');
  const displayName = String(data.displayName ?? data.DisplayName ?? data.name ?? data.Name ?? '');
  const email = String(data.email ?? data.Email ?? '');

  if (!id && !displayName && !email) return null;

  return {
    id,
    displayName,
    email,
    image: data.image ?? data.Image ?? data.img ?? data.Img ?? '',
  };
}

function normalizeAuthEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

const PHP_REGISTER_ENDPOINT = 'http://localhost/ecoswap-api/api/register.php';
const PHP_LOGIN_ENDPOINT = 'http://localhost/ecoswap-api/api/login.php';

async function registerWithPhpApi({ displayName, email, password }) {
  const res = await fetch(PHP_REGISTER_ENDPOINT, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: String(displayName ?? '').trim(),
      displayName: String(displayName ?? '').trim(),
      email: normalizeAuthEmail(email),
      password: password ?? '',
    }),
  });

  const raw = await res.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }

  if (!res.ok) {
    const fallbackMessage = typeof data === 'string' && data.trim() ? data : 'Registration failed.';
    const message =
      data && typeof data === 'object' && (data.message || data.error || data.Message || data.Error)
        ? String(data.message || data.error || data.Message || data.Error)
        : fallbackMessage;

    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  return data ?? {};
}

function parseJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;
  const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    try {
      return JSON.parse(atob(padded));
    } catch {
      return null;
    }
  }
}

export function getStoredAuthToken() {
  return (
    localStorage.getItem(ECOSWAP_TOKEN_KEY) ||
    sessionStorage.getItem(ECOSWAP_TOKEN_KEY) ||
    localStorage.getItem('token') ||
    sessionStorage.getItem('token') ||
    ''
  );
}

export function setStoredAuthToken(token, rememberMe = true) {
  const storage = rememberMe ? localStorage : sessionStorage;

  if (token) {
    const clean = String(token).replace(/^Bearer\s+/i, '').trim();

    storage.setItem(ECOSWAP_TOKEN_KEY, clean);
    storage.setItem('token', clean);
  } else {
    localStorage.removeItem(ECOSWAP_TOKEN_KEY);
    localStorage.removeItem('token');
    sessionStorage.removeItem(ECOSWAP_TOKEN_KEY);
    sessionStorage.removeItem('token');
  }
}

export function getStoredAuthUser() {
  try {
    const raw = localStorage.getItem(ECOSWAP_USER_KEY) || sessionStorage.getItem(ECOSWAP_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Store the current user.
 * IMPORTANT: passing `user = null`/undefined here means "nothing new to save",
 * NOT "clear the session". Use clearStoredAuthUser() explicitly to log out.
 * This prevents a bad/partial server response from silently wiping a valid session.
 */
export function setStoredAuthUser(user, rememberMe = true) {
  if (!user || !(user.id || user.displayName || user.email)) {
    // Nothing usable to store — leave whatever is already saved untouched.
    return;
  }
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(ECOSWAP_USER_KEY, JSON.stringify(user));
}

export function clearStoredAuthUser() {
  localStorage.removeItem(ECOSWAP_USER_KEY);
  sessionStorage.removeItem(ECOSWAP_USER_KEY);
}

export function clearAuthSession() {
  setStoredAuthToken('');
  clearStoredAuthUser();
}

export function isLoggedIn() {
  return Boolean(getStoredAuthToken()) && Boolean(getStoredAuthUser());
}

/** Login response includes `id` — JWT alone does not on this API. */
export function getEcoswapUserIdFromStoredToken() {
  const stored = getStoredAuthUser();
  if (stored?.id && String(stored.id).trim()) return String(stored.id).trim();

  const payload = parseJwtPayload(getStoredAuthToken());
  if (!payload || typeof payload !== 'object') return null;
  const claim =
    payload.sub ??
    payload.userId ??
    payload.nameid ??
    payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
  return claim != null ? String(claim) : null;
}

async function publicAuthPost(path, body) {
  const res = await fetch(`http://localhost/ecoswap-api/api/${path}`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const raw = await res.text();
  const data = parseJsonSafe(raw) ?? {};
  if (!res.ok) {
    const err = new Error(parseAuthApiError(data, raw, `Request failed (${res.status})`));
    err.status = res.status;
    throw err;
  }
  return data;
}

/**
 * Fetch the current user from the server and merge it into whatever is
 * already stored. Never clears an existing session just because the server
 * response was empty, malformed, or the request failed.
 */
export async function fetchCurrentUser() {
  const token = getStoredAuthToken();

  if (!token) return null;

  let data = null;
  try {
    const res = await fetch('http://localhost/ecoswap-api/api/currentUser.php', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });

    if (!res.ok) return getStoredAuthUser();

    data = await res.json().catch(() => null);
  } catch {
    // Network/server issue — keep whatever session we already have.
    return getStoredAuthUser();
  }

  const user = normalizeUserDto(data?.user ?? data?.User ?? data);

  const stored = getStoredAuthUser();

  if (!user) {
    // Server didn't return usable data — do NOT wipe the existing session.
    return stored;
  }

  if (user.image) {
    user.image = user.image.startsWith('http')
      ? user.image
      : `http://localhost/ecoswap-api/uploads/profile/${user.image}`;
  }

  const merged = {
    ...stored,
    ...user,
    id: user.id || stored?.id || '',
  };

  setStoredAuthUser(merged);

  return merged;
}

function parseEmailExistsResponse(data) {
  if (data === true || data === 'true') return true;
  if (data === false || data === 'false') return false;
  if (!data || typeof data !== 'object') return false;

  const existsFlag = data.exists ?? data.Exists ?? data.emailExists ?? data.EmailExists;
  if (existsFlag === true || existsFlag === 'true') return true;
  if (existsFlag === false || existsFlag === 'false') return false;

  const msg = String(data.message ?? data.Message ?? '').toLowerCase();
  if (!msg) return false;
  if (msg.includes('already exists') || msg.includes('already registered') || msg.includes('email exists')) {
    return true;
  }
  if (msg.includes('available') || msg.includes('not found') || msg.includes('does not exist')) {
    return false;
  }
  return false;
}

export async function updateProfile(profile) {
  const token = getStoredAuthToken();

  const res = await fetch('http://localhost/ecoswap-api/api/updateProfile.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      token,
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
      bio: profile.bio,
    }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Profile update failed');
  }

  return data;
}

export async function checkEmailExists(email) {
  const trimmed = normalizeAuthEmail(email);
  if (!trimmed) return false;
  const q = encodeURIComponent(trimmed);
  const res = await fetch(`http://localhost/ecoswap-api/api/check_email.php?email=${q}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (res.ok) {
    const data = await res.json().catch(() => null);
    return parseEmailExistsResponse(data);
  }
  return false;
}

export async function loginWithApi(email, password, rememberMe = false) {
  clearAuthSession();
  const normalizedEmail = normalizeAuthEmail(email);
  const res = await fetch(PHP_LOGIN_ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: normalizedEmail,
      password,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Login failed.');
  }

  if (data.token) {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(ECOSWAP_TOKEN_KEY, data.token);
    storage.setItem('token', data.token);
  }

  const user = data.user ?? data.User ?? null;
  if (user) {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(ECOSWAP_USER_KEY, JSON.stringify(user));
  }

  return data;
}

async function explainLoginFailure(email, originalError) {
  const status = originalError?.status;
  const apiMsg = String(originalError?.message ?? '').toLowerCase();
  const looksLikeAuth =
    status === 401 ||
    apiMsg.includes('invalid email') ||
    apiMsg.includes('invalid password') ||
    apiMsg.includes('unauthorized');
  if (!looksLikeAuth) throw originalError;
  try {
    const exists = await checkEmailExists(email);
    if (!exists) {
      throw new Error(
        'This email is not registered. Please sign up first, then log in with the same email and password.'
      );
    }
    throw new Error(
      'This email is registered, but the password does not match. Check caps lock and try again.'
    );
  } catch (hintError) {
    if (
      hintError?.message?.includes('not registered') ||
      hintError?.message?.includes('does not match')
    ) {
      throw hintError;
    }
    throw originalError;
  }
}

export async function forgotPassword(email) {
  const res = await fetch('http://localhost/ecoswap-api/api/forgotPassword.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  const text = await res.text();

  return JSON.parse(text);
}

export async function resetPassword(token, password) {
  const res = await fetch('http://localhost/ecoswap-api/api/resetPassword.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      token,
      password,
    }),
  });

  return await res.json();
}

export async function registerWithApi({ displayName, email, password }) {
  clearAuthSession();
  const data = await registerWithPhpApi({ displayName, email, password });
  const token = extractToken(data);
  if (token) setStoredAuthToken(token);

  const payload = data?.user ?? data?.User ?? data;
  let user = normalizeUserDto(payload);
  if (token && !user?.id) {
    try {
      const current = await fetchCurrentUser();
      user = normalizeUserDto(current) ?? user;
    } catch {
      /* keep register body user */
    }
  }
  if (user) setStoredAuthUser(user);
  return { token, ...user, raw: data };
}

export async function logoutWithApi() {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (token) {
    await fetch('http://localhost/ecoswap-api/api/logout.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  }

  localStorage.removeItem(ECOSWAP_TOKEN_KEY);
  localStorage.removeItem(ECOSWAP_USER_KEY);
  sessionStorage.removeItem(ECOSWAP_TOKEN_KEY);
  sessionStorage.removeItem(ECOSWAP_USER_KEY);
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
}

/** DELETE /api/auth/DeleteUser/{id} */
export async function deleteUserWithApi(userId) {
  let id = userId ?? getStoredAuthUser()?.id ?? getEcoswapUserIdFromStoredToken();
  if (!id || !String(id).trim()) {
    throw new Error('Could not find your account id. Please sign out and sign in again, then retry.');
  }
  id = String(id).trim();

  const token = getStoredAuthToken();
  if (!token) throw new Error('Sign in first to delete your account.');

  const encoded = encodeURIComponent(id);
  const url = `http://localhost/ecoswap-api/api/delete_user.php?id=${encoded}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  });

  if (res.ok) {
    clearAuthSession();
    return;
  }

  const raw = await res.text().catch(() => '');
  let data = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = null;
  }

  if (res.status === 500) {
    throw new Error(
      parseAuthApiError(
        data,
        raw,
        'The server could not delete your account right now. Try again later or contact support.'
      )
    );
  }

  throw new Error(parseAuthApiError(data, raw, `Delete account failed (${res.status})`));
}