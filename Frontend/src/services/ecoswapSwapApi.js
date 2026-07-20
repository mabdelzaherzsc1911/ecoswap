import {
  fetchMyItems,
  fetchUserItems,
  resolveItemImageUrl,
} from "./ecoswapItemsApi";
import { getEcoswapUserIdFromStoredToken } from "./ecoswapAuthApi";

const API = "http://localhost/ecoswap-api/api";

function unwrapList(data) {
  if (Array.isArray(data)) return data;

  if (data && typeof data === "object") {
    return (
      data.data ||
      data.items ||
      data.results ||
      data.swaps ||
      []
    );
  }

  return [];
}

function isValidImageUrl(url) {
  if (!url) return false;

  return (
    url.startsWith("http") ||
    url.startsWith("/") ||
    url.includes("uploads")
  );
}

function applyItemImages(target, item) {
  if (!item) return;

  const img = item.image || item.images?.[0];

  if (!img) return;

  target.image = img;
  target.images = [img];
}

export function normalizeSwapHistoryRow(row) {
  return {
    id: String(row.id),

    status: row.status,

    createdAt: row.created_at,

    selectedProduct: {
      id: row.offered_product_id,

      name: row.offered_title,

      image: resolveItemImageUrl(row.offered_image),

      images: [resolveItemImageUrl(row.offered_image)],

      owner: {
        name: row.requester_name,
      },
    },

    targetLabel: row.wanted_title,

    targetImage: resolveItemImageUrl(row.wanted_image),
  };
}

export function normalizeIncomingSwapRow(row) {
  return {
    id: String(row.id),

    status: row.status,

    requesterId: row.requester_id,

    requesterName: row.requester_name,

    offeredItemId: row.offered_product_id,

    requestedItemId: row.wanted_product_id,

    createdAt: row.created_at,

    swapProduct: {
      id: row.wanted_product_id,

      name: row.wanted_title,

      image: resolveItemImageUrl(row.wanted_image),

      images: [resolveItemImageUrl(row.wanted_image)],

      owner: {
        id: row.owner_id,

        name: row.owner_name,
      },
    },

    selectedProduct: {
      id: row.offered_product_id,

      name: row.offered_title,

      image: resolveItemImageUrl(row.offered_image),

      images: [resolveItemImageUrl(row.offered_image)],

      owner: {
        name: row.requester_name,
      },
    },
  };
}

async function resolveOfferedProduct(row) {
  if (row.offeredItemId) {
    try {
      return await fetchMyItems(row.offeredItemId);
    } catch {}
  }

  if (!row.requesterId) return null;

  try {
    const items = await fetchUserItems(row.requesterId);

    return (
      items.find(
        (item) =>
          item.title?.toLowerCase() ===
          row.selectedProduct.name?.toLowerCase()
      ) || null
    );
  } catch {
    return null;
  }
}
/* ===========================
   CREATE SWAP REQUEST
=========================== */

export async function createSwapRequest({
  itemIOfferId,
  itemIWantId,
}) {
  const userId = Number(localStorage.getItem("user_id"));

  const fd = new FormData();

  fd.append("user_id", userId);
  fd.append("wanted_product_id", itemIWantId);
  fd.append("offered_product_id", itemIOfferId);

  const res = await fetch(`${API}/create_swap.php`, {
    method: "POST",
    body: fd,
  }) ;

  const data = await res.json();

  if (!res.ok || data.success === false) {
    throw new Error(data.message || "Failed to create swap request");
  }

  return data;
}
export async function fetchLatestSwaps() {
  const res = await fetch(`${API}/latestSwaps.php`);

  const data = await res.json();

  if (!res.ok) {
    throw new Error("Failed to load latest swaps");
  }

  return data.map((swap) => ({
    id: swap.id,
    title: swap.title,
    image: resolveItemImageUrl(swap.image),
    time: swap.time,
  }));
}

export async function fetchSuccessfulSwaps() {
  const userId = getEcoswapUserIdFromStoredToken();

  const res = await fetch(
    `${API}/successful_swaps.php?user_id=${userId}`
  );

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.message);
  }

  return data.data;
}


/* ===========================
   INCOMING REQUESTS
=========================== */

export async function fetchIncomingSwapRequests() {
  const userId = getEcoswapUserIdFromStoredToken();

  const res = await fetch(
    `${API}/incoming_swap_requests.php?user_id=${userId}`
  );

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.message);
  }

  return data.data;
}

/* ===========================
   ACCEPT SWAP
=========================== */

export async function acceptSwapRequest(id) {
  const formData = new FormData();
  formData.append("id", id);

  const res = await fetch(`${API}/accept_swap_request.php`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.message);
  }

  return data;
}

/* ===========================
   DECLINE SWAP
=========================== */

export async function declineSwapRequest(id) {
  const formData = new FormData();
  formData.append("id", id);

  const res = await fetch(`${API}/decline_swap_request.php`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.message);
  }

  return data;
}
/* ===========================
   SWAP HISTORY
=========================== */


export async function fetchSwapHistory() {
  const userId = getEcoswapUserIdFromStoredToken();

  const res = await fetch(
    `${API}/swap_history.php?user_id=${userId}`
  );

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Failed to load swap history");
  }

  return (data.history || [])
    .map(normalizeSwapHistoryRow)
    .filter(Boolean);
}
/* ===========================
   ENRICH INCOMING SWAP ROWS
=========================== */

async function enrichIncomingSwapRows(rows) {
  if (!rows || rows.length === 0) return [];

  let myItems = [];

  try {
    myItems = await fetchMyItems();
  } catch (err) {
    console.error("Unable to load my items", err);
    myItems = [];
  }

  const enrichedRows = await Promise.all(
    rows.map(async (row) => {
      const next = {
        ...row,
        swapProduct: { ...row.swapProduct },
        selectedProduct: { ...row.selectedProduct },
      };

      /* -----------------------------
         My Item (Wanted Product)
      ------------------------------*/

      let myItem = null;

      if (next.requestedItemId) {
        myItem =
          myItems.find(
            (item) =>
              String(item.id) === String(next.requestedItemId)
          ) || null;
      }

      if (!myItem && next.swapProduct?.name) {
        myItem =
          myItems.find(
            (item) =>
              item.title?.toLowerCase() ===
              next.swapProduct.name.toLowerCase()
          ) || null;
      }

      if (!myItem && next.requestedItemId) {
        try {
          myItem = await fetchMyItems(next.requestedItemId);
        } catch (e) {}
      }

      applyItemImages(next.swapProduct, myItem);

      /* -----------------------------
         Offered Product
      ------------------------------*/

      let offeredItem = null;

      try {
        offeredItem = await resolveOfferedProduct(next);
      } catch (e) {}

      applyItemImages(next.selectedProduct, offeredItem);

      return next;
    })
  );

  return enrichedRows;
}

/* ===========================
   IMAGE HELPERS
=========================== */

export function getSwapImage(product) {
  if (!product)
    return "https://via.placeholder.com/100";

  if (product.image && isValidImageUrl(product.image))
    return product.image;

  if (
    product.images &&
    product.images.length > 0 &&
    isValidImageUrl(product.images[0])
  )
    return product.images[0];

  return "https://via.placeholder.com/100";
}

export function getSwapStatusColor(status) {
  switch (String(status).toLowerCase()) {
    case "accepted":
      return "green";

    case "declined":
      return "red";

    case "cancelled":
      return "red";

    case "pending":
      return "orange";

    default:
      return "gray";
  }
}

export function sortSwapRequests(rows) {
  return [...rows].sort((a, b) => {
    const d1 = new Date(a.createdAt || 0);
    const d2 = new Date(b.createdAt || 0);

    return d2 - d1;
  });
}

export function filterPendingRequests(rows) {
  return rows.filter(
    (r) => String(r.status).toLowerCase() === "pending"
  );
}

export function filterAcceptedRequests(rows) {
  return rows.filter(
    (r) => String(r.status).toLowerCase() === "accepted"
  );
}

export function filterDeclinedRequests(rows) {
  return rows.filter((r) => {
    const status = String(r.status).toLowerCase();

    return (
      status === "declined" ||
      status === "cancelled"
    );
  });
}