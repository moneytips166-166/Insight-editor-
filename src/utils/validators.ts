// ------------------------------------------------------------------
// Validation helpers (PRD 10.2)
// ------------------------------------------------------------------

export function isValidImageUrl(url: string): boolean {
  if (!url || !url.trim()) return false;
  try {
    const u = new URL(url.trim());
    return u.protocol === "http:" || u.protocol === "https:" || u.protocol === "data:" || u.protocol === "blob:";
  } catch {
    return false;
  }
}

export function isValidUsername(name: string): boolean {
  return /^[a-zA-Z0-9._]{1,30}$/.test(name.trim());
}

/** Loose key format check before hitting the backend */
export function looksLikeKey(raw: string): boolean {
  const v = raw.trim();
  return v.length >= 4 && v.length <= 64 && /^[a-zA-Z0-9\-]+$/.test(v);
}

/** Strip anything weird from a key input */
export function sanitizeKey(raw: string): string {
  return raw.trim().toUpperCase();
}

/** Basic email sanity */
export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}
