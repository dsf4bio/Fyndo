/** The visitor's list. Only product codes are kept: Amazon does not allow storing its prices, titles or images. */
export const LIST_KEY = "fyndo:list";
export const MAX_SAVED = 20;
export const PRODUCT_ID = /^[A-Z0-9]{10}$/;

/** The stored text can be edited or damaged by anyone using the browser, so it is never trusted. */
export function parseList(stored: string): string[] {
  try {
    const ids: unknown = JSON.parse(stored);
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.filter((id): id is string => typeof id === "string" && PRODUCT_ID.test(id)))].slice(0, MAX_SAVED);
  } catch {
    return [];
  }
}

/** Newest first. Returns null when the list is full: an old product is never dropped to make room. */
export function toggleSaved(ids: string[], id: string): string[] | null {
  if (ids.includes(id)) return ids.filter((other) => other !== id);
  return ids.length < MAX_SAVED ? [id, ...ids] : null;
}
