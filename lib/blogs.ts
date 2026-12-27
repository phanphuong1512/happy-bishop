import { cache } from "react";
import type { BlogPost } from "@/app/blog/data";
import { NoDatabaseError, getDatabase } from "@/lib/database";
import { isRealDate, isRecord, isSafeImage, isSlug, lines, text } from "@/lib/validate";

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

/** Without a database, reading falls back to the live articles. Writing never does. */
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

export type PostInput = Omit<BlogPost, "id">;

function toColumns({ slug, title, date, summary, coverImage, content, recapLink }: PostInput) {
  return [
    slug,
    title,
    date,
    summary,
    coverImage,
    JSON.stringify(content),
    recapLink?.text ?? "",
    recapLink?.targetSlug ?? "",
  ];
}

async function write(sql: string, values: unknown[]) {
  const db = await getDatabase();
  if (!db) throw new NoDatabaseError();
  const { meta } = await db.prepare(sql).bind(...values).run();
  return meta.changes > 0;
}

export function createPost(post: PostInput) {
  return write(
    "INSERT INTO blogs (slug, title, date, summary, cover_image, content, recap_link_text, recap_link_target_slug) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    toColumns(post),
  );
}

/** Resolves to false when there is no article with that id. */
export function updatePost(id: number, post: PostInput) {
  return write(
    "UPDATE blogs SET slug = ?, title = ?, date = ?, summary = ?, cover_image = ?, content = ?, recap_link_text = ?, recap_link_target_slug = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    [...toColumns(post), id],
  );
}

/** Resolves to false when there is no article with that id. */
export function deletePost(id: number) {
  return write("DELETE FROM blogs WHERE id = ?", [id]);
}

/** Cleans up a request body, or returns the message to show the admin. */
export function parsePost(body: unknown): PostInput | string {
  if (!isRecord(body)) return "Dữ liệu gửi lên không hợp lệ.";

  const title = text(body.title);
  const slug = text(body.slug);
  const date = text(body.date);
  const coverImage = text(body.coverImage);
  const summary = text(body.summary);
  const content = lines(body.content);
  if (!title) return "Nhập tiêu đề bài viết.";
  if (!isSlug(slug)) return "Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang.";
  if (!isRealDate(date.split("/").reverse().join("-"))) {
    return "Nhập ngày đăng theo dạng ngày/tháng/năm, ví dụ 05/03/2025.";
  }
  if (!coverImage) return "Tải lên ảnh bìa cho bài viết.";
  if (!isSafeImage(coverImage)) return "Ảnh bìa không hợp lệ. Tải ảnh khác lên.";
  if (!summary) return "Nhập tóm tắt bài viết.";
  if (content.length === 0) return "Nhập nội dung bài viết.";

  const targetSlug = text(body.recapLinkTargetSlug);
  const linkText = text(body.recapLinkText);
  if (targetSlug && !isSlug(targetSlug)) return "Bài liên quan không hợp lệ. Chọn lại bài khác.";
  if (targetSlug && !linkText) return "Nhập chữ hiển thị cho bài liên quan.";

  return {
    title,
    slug,
    date,
    summary,
    coverImage,
    content,
    recapLink: targetSlug ? { text: linkText, targetSlug } : undefined,
  };
}
