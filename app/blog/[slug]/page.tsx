import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadPosts } from "@/lib/blogs";
import { resizedCover } from "@/lib/site";
import { PostView } from "./view";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

async function findPost({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const posts = await loadPosts();
  return { posts, post: posts?.find((post) => post.slug === slug || String(post.id) === slug) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { post } = await findPost(props);
  if (!post) return { title: "Tin tức" };
  const image = resizedCover(post.coverImage, 1200) ?? "/og.jpg";
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      siteName: "Happy Bishops",
      locale: "vi_VN",
      url: `/blog/${post.slug}`,
      title: post.title,
      description: post.summary,
      images: [image],
    },
  };
}

export default async function Page(props: Props) {
  const { posts, post } = await findPost(props);
  if (posts && !post) notFound();
  return (
    <PostView
      post={post ?? null}
      others={posts?.filter((other) => other !== post).slice(0, 3) ?? []}
    />
  );
}
