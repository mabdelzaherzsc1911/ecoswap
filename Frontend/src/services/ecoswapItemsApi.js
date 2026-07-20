/**
 * Item API helpers for the PHP backend.
 */
 
// import { getEcoswapApiBase, resolveCategoryImageUrl } from './ecoswapCategoriesApi';
 const API = "http://localhost/ecoswap-api/api";
export function resolveItemImageUrl(url) {
  if (!url) return null;

  if (url.startsWith("http")) return url;

  return `http://localhost/ecoswap-api/uploads/${url}`;
}
 

 

 
/** UI condition → Swagger ItemCondition enum (0, 1, 2). */
export function conditionLabelToItemConditionEnum(label) {
    return label;
}
 
export function isLikelyUuid(id) {
    return !!id;
}
 export function isItemAvailableForSwap(item) {
    if (!item) return false;

    const available = item.isAvailable ?? item.IsAvailable;

    if (available === false) return false;

    if (String(available).toLowerCase() === "false") return false;

    return true;
}
/** Hide listings that were swapped or marked unavailable on the server. */

 
/**
 * @param {object} opts
 * @param {string} [opts.sort]
 * @param {string} [opts.search]
 * @param {number} [opts.categoryId]
 * @param {string} [opts.buyerEmail]
 * @param {number} [opts.pageIndex]
 * @param {number} [opts.pageSize]
 */
export async function fetchAvailableItems() {
  const res = await fetch(`${API}/get_items.php`);

  const rows = await res.json();

  return rows.map(row => ({
    id: row.id,
    title: row.title,
    name: row.title,
    category: row.category,
    swapPerformance: row.swap_performance,
    location: row.location,
    condition: row.item_condition,
    description: row.description,
    image: row.image,
    images: row.image ? [row.image] : [],
    ownerName: row.ownerName,
    owner: {
      id: row.ownerId,
      name: row.ownerName,
    },
  }));
}
 
/**
 * @param {string} query
 * @param {{ pageIndex?: number, pageSize?: number, sort?: string, categoryId?: number }} [opts]
 */
export async function searchAvailableItems(search) {

  const res = await fetch(
    `${API}/searchItems.php?search=${encodeURIComponent(search)}`
  );

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Search failed");
  }

  return {
    count: data.count,
    products: data.products.map(row => ({
      id: row.id,
      title: row.title,
      name: row.title,
      category: row.category,
      swapPerformance: row.swap_performance,
      location: row.location,
      condition: row.condition || row.item_condition,
      description: row.description,
      image: resolveItemImageUrl(row.image),
      images: row.image ? [resolveItemImageUrl(row.image)] : []
    }))
  };
}
export async function fetchUserItems(userId) {
  const res = await 
fetch(
`http://localhost/ecoswap-api/api/get_my_items.php?user_id=${userId}`)  ;

  const rows = await res.json();

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    name: row.title,
    category: row.category,
    swapPerformance: row.swap_performance,
    location: row.location,
    condition: row.item_condition,
    description: row.description,
 image: resolveItemImageUrl(row.image),
images: row.image ? [resolveItemImageUrl(row.image)] : [],
    owner: {
      id: row.ownerId,
      name: row.ownerName,
    },
  }));
}
 
/**
 * GET /api/Item/GetItemsByUserId
 * @param {{ pageIndex?: number, pageSize?: number }} [opts]
 */
export async function fetchItemById(id) {

    const res = await fetch(`${API}/get_item.php?id=${id}`);

   const data = await res.json();

const row = data.item;

return {
    id: row.id,
    title: row.title,
    category: row.category,
    swapPerformance: row.swap_performance,
    location: row.location,
    condition: row.item_condition,
    description: row.description,

    image: row.image,
    images: row.images || [],

    ownerId: row.ownerId,
    ownerName: row.ownerName,
    ownerImage: row.ownerImage
};
}
 
/**
 * @param {string} userId
 */

/**
 * @param {string} itemId UUID
 */

 
/**
 * @param {string} itemId UUID
 */


export async function deleteItem(id) {

    const res = await fetch(`${API}/delete_item.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ id })
    });

    return await res.json();
}
   

 

 
/**
 * PUT /api/Item/{id} — update item details
 * @returns {Promise<{ raw: object, item: object }|null>} null when endpoint unavailable
 */

/**
 * PUT /api/Item/{id}/images — update item images only
 * @param {string} itemId UUID
 * @param {File[]} imageFiles
 */
export async function updateItemMultipart(id, payload) {

    const fd = new FormData();

    fd.append("id", id);
    fd.append("Title", payload.title);
    fd.append("Category", payload.category);
    fd.append("SwapPerformance", payload.swapPerformance);
    fd.append("Location", payload.location);
    fd.append("Condition", payload.condition);
    fd.append("Description", payload.description);

payload.imageFiles.forEach(file => {
    fd.append("Images[]", file);
}); 

    const res = await fetch(`${API}/update_item.php`, {
        method: "POST",
        body: fd
    });

    return await res.json();
}
 
/**
 * POST /api/Item/additem
 */
export async function addItemMultipart(payload) {

    const fd = new FormData();

    fd.append("UserId", payload.userId);
    fd.append("Title", payload.title);
    fd.append("Category", payload.category);
    fd.append("SwapPerformance", payload.swapPerformance);
    fd.append("Location", payload.location);
    fd.append("Condition", payload.condition);
    fd.append("Description", payload.description);

    payload.imageFiles.forEach((file) => {
        fd.append("Images[]", file);
    });

    const res = await fetch(`${API}/add_item.php`, {
        method: "POST",
        body: fd
    });

    return await res.json();
}
 
export async function fetchMyItems() {
  const user = JSON.parse(localStorage.getItem("ecoswap_user"));

  const res = await fetch(
    `${API}/get_my_items.php?user_id=${user.id}`
  );

  const rows = await res.json();

  return rows.map(row => ({
    id: row.id,
    title: row.title,
    name: row.title,
    category: row.category,
    swapPerformance: row.swap_performance,
    location: row.location,
    condition: row.item_condition,
    description: row.description,
    image: resolveItemImageUrl(row.image),
    images: row.image ? [resolveItemImageUrl(row.image)] : []
  }));
}