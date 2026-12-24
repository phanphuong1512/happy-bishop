import type { MetadataRoute } from "next";
import { loadPosts } from "@/lib/blogs";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const pages = ["", "/gioi-thieu", "/su-kien", "/su-kien/giai-dau", "/su-kien/workshop", "/blog", "/lien-he"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await loadPosts()) ?? [];
  return [...pages, ...posts.map((post) => `/blog/${encodeURIComponent(post.slug)}`)].map((path) => ({
    url: siteUrl + path,
  }));
}
