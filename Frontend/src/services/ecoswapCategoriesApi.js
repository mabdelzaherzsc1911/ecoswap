/**
 * Categories API — https://eccoswap.runasp.net/swagger/index.html
 * GET    /api/Categories/allcategories
 * GET    /api/Categories/{id}
 * POST   /api/Categories/addcategory (multipart)
 * DELETE /api/Categories/{id}
 */

import { getStoredAuthToken } from "./ecoswapAuthApi";

const API = "http://localhost/ecoswap-api";
const PHP_CATEGORIES_ENDPOINT = "/api/categories.php";

const base = API;

// export function getEcoswapApiBase() {
 


export function resolveCategoryImageUrl(imageUrl) {
  if (!imageUrl) return null;

  if (imageUrl.startsWith("http")) return imageUrl;

  return `${API}/uploads/${imageUrl}`;
}

/** Normalize category labels for matching (extra spaces, case). */
export function normalizeCategoryName(name) {
  return String(name ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function mapCategoryRow(row) {
  if (!row || typeof row !== 'object') return null;
  const id = row.id ?? row.Id;
  const name = String(row.name ?? row.Name ?? '').trim().replace(/\s+/g, ' ');
  if (!name) return null;
  return {
    id,
    name,
    image: resolveCategoryImageUrl(
      row.image ??
      row.Image ??
      row.img ??
      row.imageUrl ??
      row.ImageUrl
    ),
  };
}

function unwrapCategoryPayload(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  return (
    data.categories ??
    data.Categories ??
    data.value ??
    data.Value ??
    data.items ??
    data.data ??
    data.results ??
    []
  );
}

function mapCategoryRows(data) {
  const list = unwrapCategoryPayload(data);
  if (!Array.isArray(list)) return [];
  return list.map(mapCategoryRow).filter(Boolean);
}

/** Find a category row by display name (case/space insensitive). */
export function findCategoryByName(rows, name) {
  const target = normalizeCategoryName(name);
  if (!target) return null;
  return (rows || []).find((r) => normalizeCategoryName(r.name) === target) ?? null;
}

/** GET /api/Categories/allcategories */
export async function fetchCategories() {
  // const base = getEcoswapApiBase();
 const res = await fetch("http://localhost/ecoswap-api/api/categories.php", {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const raw = await res.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    const msg =
      (data && (data.message || data.Message)) || raw || `Categories request failed (${res.status})`;
    throw new Error(msg);
  }
  return mapCategoryRows(data);
}

/** GET /api/Categories/{id} */
export async function fetchCategoryById(categoryId) {
  // const base = getEcoswapApiBase();
  const id = encodeURIComponent(String(categoryId ?? ''));
  const res = await fetch(`${base}${PHP_CATEGORIES_ENDPOINT}?id=${id}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const raw = await res.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    const msg =
      (data && (data.message || data.Message)) || raw || `Category not found (${res.status})`;
    throw new Error(msg);
  }
  const mapped = mapCategoryRow(data);
  if (!mapped) throw new Error('Invalid category payload');
  return mapped;
}

function categoryAuthHeaders({ formData = false } = {}) {
  const token = getStoredAuthToken();
  const h = {};
  if (!formData) h.Accept = 'application/json';
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

/**
 * POST /api/Categories/addcategory — multipart: Name, Image
 * @param {{ name: string, imageFile: File }} payload
 */
export async function addCategory({ name, imageFile }) {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) throw new Error('Category name is required.');
  if (!imageFile) throw new Error('Category image is required.');

  // const base = getEcoswapApiBase();
  const form = new FormData();
  form.append('name', trimmed);
  form.append('image', imageFile);
  form.append('Name', trimmed);
  form.append('Image', imageFile);

  const res = await fetch(`${base}${PHP_CATEGORIES_ENDPOINT}`, {
    method: 'POST',
    headers: categoryAuthHeaders({ formData: true }),
    body: form,
  });
  const raw = await res.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    const msg =
      (data && (data.message || data.Message)) || raw || `Add category failed (${res.status})`;
    throw new Error(msg);
  }
  const mapped = mapCategoryRow(data) ?? { id: data?.id ?? data?.Id, name: trimmed };
  return mapped;
}

/** DELETE /api/Categories/{id} */
export async function deleteCategory(categoryId) {
  const id = encodeURIComponent(String(categoryId ?? ''));
  if (!id) throw new Error('Category id is required.');

  // const base = getEcoswapApiBase();
  const res = await fetch(`${base}${PHP_CATEGORIES_ENDPOINT}?id=${id}`, {
    method: 'DELETE',
    headers: categoryAuthHeaders(),
  });
  if (res.ok || res.status === 204) return;

  const raw = await res.text().catch(() => '');
  let msg = raw || `Delete category failed (${res.status})`;
  try {
    const data = raw ? JSON.parse(raw) : {};
    msg = data.message || data.Message || msg;
  } catch {
    /* keep msg */
  }
  throw new Error(msg);
}
