import type { Metadata } from "next";
import { PostView } from "./view";

export const metadata: Metadata = { title: "Tin tức" };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PostView key={slug} slug={slug} />;
}
