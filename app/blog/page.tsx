import type { Metadata } from "next";
import { loadPosts } from "@/lib/blogs";
import { BlogView } from "./view";

export const metadata: Metadata = {
  title: "Tin tức",
  description: "Tin tức và câu chuyện từ cộng đồng cờ vua Happy Bishops.",
};

/** Articles are edited in /admin/blog, so every request reads the current ones. */
export const dynamic = "force-dynamic";

export default async function Page() {
  return <BlogView posts={await loadPosts()} />;
}
