/** Helpers for cleaning up request bodies sent by the admin. */

export const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export const lines = (value: unknown) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export function isRealDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

export const isSlug = (slug: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);

/** Only site paths and web addresses, so a link can never run script. */
export const isSafeUrl = (url: string) => /^\/(?![/\\])/.test(url) || /^https?:\/\//i.test(url);

export const isSafeImage = (url: string) => isSafeUrl(url) || url.startsWith("data:image/");
