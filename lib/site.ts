export const siteUrl = "https://happybishops.com";

const cdn = "https://assets.happybishops.com/";

/** Widths the cover route will produce. */
export const coverWidths = [480, 800, 1200, 1800];

/** Uploaded photos can be several megabytes, so they go through the resizer. */
export function resizedCover(src: string, width: number): string | null {
  const key = src.startsWith(cdn) ? src.slice(cdn.length) : "";
  return /^blog\/[\w.-]+$/.test(key) ? `/api/cover?key=${key}&w=${width}` : null;
}
