/** Demo catalog for `/product/:productId` — keys match dashboard & suggested cards. */

const LIST_LOCATION = 'Maadi';

const SUGGESTED_DEFAULT = [
  { id: 's1', title: 'Bluetooth Mouse', condition: 'Like new' },
  { id: 's2', title: 'Wireless Headset', condition: 'Good' },
  { id: 's3', title: 'Smart Glasses', condition: 'Like new' },
  { id: 's4', title: 'Portable Speaker', condition: 'Good' },
];

const products = {
  '1': {
    title: 'Wireless Bluetooth Headset',
    shortDescription:
      'Premium over-ear sound, long battery life, and a stable Bluetooth link — great for work calls and music on the go.',
    description:
      'Premium sound with deep bass and crisp highs. Comfortable over-ear cushions for long sessions. Reliable Bluetooth connection and long battery life — ideal for work, travel, or everyday listening.',
    category: 'Headset',
    condition: 'Good',
    location: LIST_LOCATION,
    tradeType: 'Free/Swap',
    gallery: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&h=800&fit=crop',
    ],
    suggested: SUGGESTED_DEFAULT,
  },
  '2': {
    title: 'Black Sports Cap',
    shortDescription:
      'Breathable fabric and an adjustable strap — ideal for running or daily wear. Clean, lightly used, ready to swap.',
    description:
      'Lightweight cap with breathable fabric and an adjustable strap. Great for outdoor runs and everyday wear — clean and lightly used.',
    category: 'Accessories',
    condition: 'Like New',
    location: LIST_LOCATION,
    tradeType: 'Free/Swap',
    gallery: [
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1556306535-38febf6782e7?w=800&h=800&fit=crop',
    ],
    suggested: SUGGESTED_DEFAULT,
  },
  s1: {
    title: 'Bluetooth Mouse',
    shortDescription:
      'Ergonomic wireless mouse with smooth tracking and long battery life — perfect for desk setup or travel.',
    description:
      'Ergonomic wireless mouse with smooth tracking and long battery life. Compact and comfortable for desk or travel.',
    category: 'Electronics',
    condition: 'Like new',
    location: LIST_LOCATION,
    tradeType: 'Free/Swap',
    gallery: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39a7?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1563298723-dcfebaa392e7?w=800&h=800&fit=crop',
    ],
    suggested: SUGGESTED_DEFAULT,
  },
  s2: {
    title: 'Wireless Headset',
    shortDescription:
      'Foldable over-ears with balanced sound and a padded headband — comfortable for long calls or playlists.',
    description:
      'Over-ear wireless headphones with clear mids and balanced sound. Foldable design, padded headband, great for calls and music.',
    category: 'Headset',
    condition: 'Good',
    location: LIST_LOCATION,
    tradeType: 'Free/Swap',
    gallery: [
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=800&h=800&fit=crop',
    ],
    suggested: SUGGESTED_DEFAULT,
  },
  s3: {
    title: 'Smart Glasses',
    shortDescription:
      'Lightweight frames with UV protection — barely worn, great for sunny days or as a sharp everyday accessory.',
    description:
      'Stylish frames with UV protection. Lightweight build, barely worn — perfect for sunny days or as a fashion piece.',
    category: 'Accessories',
    condition: 'Like new',
    location: LIST_LOCATION,
    tradeType: 'Free/Swap',
    gallery: [
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800&h=800&fit=crop',
    ],
    suggested: SUGGESTED_DEFAULT,
  },
  s4: {
    title: 'Portable Speaker',
    shortDescription:
      'Compact Bluetooth speaker with punchy sound; water-resistant and great for small gatherings or outdoors.',
    description:
      'Compact Bluetooth speaker with punchy sound for its size. Water-resistant, ideal for picnics and small gatherings.',
    category: 'Electronics',
    condition: 'Good',
    location: LIST_LOCATION,
    tradeType: 'Free/Swap',
    gallery: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e2?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1589492477829-5e65395b96cc?w=800&h=800&fit=crop',
    ],
    suggested: SUGGESTED_DEFAULT,
  },
};

export function getProductById(productId) {
  if (!productId) return products['1'];
  return products[productId] ?? products['1'];
}

/** Returns catalog entry only if `productId` exists — no fallback to default product. */
export function getCatalogProductStrict(productId) {
  if (productId == null || productId === '') return null;
  return products[productId] ?? null;
}

/** Card row on dashboard / profile — matches `productId` in routes. */
export function getListingCardById(productId) {
  const p = products[productId];
  if (!p) return null;
  return {
    id: productId,
    title: p.title,
    condition: p.condition,
    location: p.location,
    description: p.shortDescription,
    imageSrc: p.gallery[0],
  };
}

export const DEFAULT_LISTING_IDS = ['1', '2'];

export function getDefaultListingItems() {
  return DEFAULT_LISTING_IDS.map((id) => getListingCardById(id)).filter(Boolean);
}

/** Inline product preview in chat (image + copy). */
export function getProductChatAttachment(productId) {
  const p = products[productId];
  if (!p) return null;
  return {
    productId,
    title: p.title,
    description: p.shortDescription,
    imageSrc: p.gallery[0],
    condition: p.condition,
    category: p.category,
  };
}

/** Suggested carousel: full copy + cover image from catalog. */
export function resolveSuggestedItem(item) {
  const p = products[item.id];
  if (!p) {
    return {
      ...item,
      imageSrc: '',
      description: '',
      category: '',
    };
  }
  return {
    ...item,
    imageSrc: p.gallery[0],
    description: p.shortDescription,
    category: p.category,
  };
}

/** All listing ids (order used to backfill when a suggested item is dismissed). */
export const SUGGEST_BACKFILL_ORDER = ['1', '2', 's1', 's2', 's3', 's4'];

/**
 * Build suggested row: keep base order, drop dismissed + current product, then fill slots from pool.
 */
export function buildSuggestedListForPage(currentProductId, baseSuggested, dismissedIds) {
  const dismissed = dismissedIds instanceof Set ? dismissedIds : new Set(dismissedIds);
  const targetLen = baseSuggested.length;
  const used = new Set();
  const out = [];

  for (const item of baseSuggested) {
    if (out.length >= targetLen) break;
    if (item.id === currentProductId || dismissed.has(item.id)) continue;
    out.push(item);
    used.add(item.id);
  }

  for (const id of SUGGEST_BACKFILL_ORDER) {
    if (out.length >= targetLen) break;
    if (id === currentProductId || dismissed.has(id) || used.has(id)) continue;
    const p = products[id];
    if (!p) continue;
    out.push({ id, title: p.title, condition: p.condition });
    used.add(id);
  }

  return out.map((item) => resolveSuggestedItem(item));
}
