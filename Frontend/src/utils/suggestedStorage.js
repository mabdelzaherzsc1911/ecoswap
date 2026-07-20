const DISMISSED_SUGGESTED_IDS_KEY = 'dismissedSuggestedIds';

function safeParseJson(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

/**
 * Returns a Set of suggested ids that were dismissed by the user.
 * Used to keep the suggested carousel fresh across visits.
 */
export function getDismissedSuggestedIds() {
  if (typeof window === 'undefined') return new Set();

  const raw = window.localStorage.getItem(DISMISSED_SUGGESTED_IDS_KEY);
  const parsed = raw ? safeParseJson(raw) : [];

  if (!Array.isArray(parsed)) return new Set();
  return new Set(parsed);
}

export function dismissSuggestedId(id) {
  if (typeof window === 'undefined' || !id) return;

  const current = getDismissedSuggestedIds();
  current.add(String(id));

  window.localStorage.setItem(
    DISMISSED_SUGGESTED_IDS_KEY,
    JSON.stringify(Array.from(current))
  );
}

