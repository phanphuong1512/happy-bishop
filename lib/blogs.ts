import { cache } from "react";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { BlogPost } from "@/app/blog/data";

type Row = {
  id: number;
  slug: string;
  title: string;
  date: string;
  summary: string;
  cover_image: string;
  content: string;
  recap_link_text: string | null;
  recap_link_target_slug: string | null;
};

type Statement = {
  bind(...values: unknown[]): Statement;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
};

type Database = { prepare(sql: string): Statement };

/** null outside the Workers runtime, e.g. under plain `next start`. */
async function getDatabase(): Promise<Database | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { DB?: Database }).DB ?? null;
  } catch {
    return null;
  }
}

function parseContent(content: string): string[] {
  try {
    const parsed: unknown = JSON.parse(content);
    return Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
  } catch {
    return [content];
  }
}

const toPost = (row: Row): BlogPost => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  date: row.date,
  summary: row.summary ?? "",
  coverImage: row.cover_image ?? "",
  content: parseContent(row.content),
  recapLink: row.recap_link_text
    ? { text: row.recap_link_text, targetSlug: row.recap_link_target_slug ?? "" }
    : undefined,
});

/** Local development has no database, so it shows the live articles. */
async function fetchLive<T>(path: string): Promise<T | null> {
  const res = await fetch(`https://happybishops.com/api/blogs${path}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return ((await res.json()) as { data?: T }).data ?? null;
}

export async function listPosts(): Promise<BlogPost[]> {
  const db = await getDatabase();
  if (!db) return (await fetchLive<BlogPost[]>("")) ?? [];
  const { results } = await db.prepare("SELECT * FROM blogs ORDER BY id DESC").all<Row>();
  return results.map(toPost);
}

/** Looks an article up by slug or id; null when there is none. */
export async function getPost(key: string): Promise<BlogPost | null> {
  const db = await getDatabase();
  if (!db) return fetchLive<BlogPost>(`/${encodeURIComponent(key)}`);
  const row = await db.prepare("SELECT * FROM blogs WHERE slug = ? OR id = ?").bind(key, key).first<Row>();
  return row && toPost(row);
}

/** For pages: null means the articles could not be loaded. Read once per request. */
export const loadPosts = cache(async (): Promise<BlogPost[] | null> => {
  try {
    return await listPosts();
  } catch (error) {
    console.error("Loading articles failed:", error);
    return null;
  }
});
