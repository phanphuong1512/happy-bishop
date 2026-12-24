"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SitePage } from "@/components/site/page";
import { useT } from "@/components/site/shared";
import type { BlogPost } from "../data";
import { Cover, LoadError, PostCard, useBlogPosts } from "../parts";

type State =
  | { status: "loading" | "missing" | "error" }
  | { status: "ready"; post: BlogPost };

export function PostView({ slug }: { slug: string }) {
  const t = useT();
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const { posts } = useBlogPosts();

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/blogs/${encodeURIComponent(slug)}`)
      .then(async (res): Promise<State> => {
        if (res.status === 404) return { status: "missing" };
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body: { data?: BlogPost } = await res.json();
        return body.data ? { status: "ready", post: body.data } : { status: "missing" };
      })
      .then((next) => {
        if (!cancelled) setState(next);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Article fetch failed:", error);
        setState({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [slug, attempt]);

  const others = posts.filter((other) => other.slug !== slug).slice(0, 3);

  return (
    <SitePage>
      <div className="wrap pt-6 pb-20 min-[900px]:pt-10 min-[900px]:pb-28">
        <Link href="/blog" className="prose-link inline-flex min-h-[44px] items-center">
          {t("Tất cả tin tức", "All news")}
        </Link>

        {state.status === "loading" && (
          <div role="status" className="mt-8">
            <span className="sr-only">{t("Đang tải bài viết", "Loading article")}</span>
            <div className="skeleton h-14 max-w-[900px]" />
            <div className="skeleton mt-4 h-14 max-w-[600px]" />
            <div className="skeleton mt-12 aspect-[2/1] rounded-3xl!" />
          </div>
        )}

        {state.status === "error" && (
          <div className="mt-8">
            <LoadError
              onRetry={() => {
                setState({ status: "loading" });
                setAttempt((n) => n + 1);
              }}
            />
          </div>
        )}

        {state.status === "missing" && (
          <div className="mt-8 max-w-[52ch] rounded-3xl rounded-tl-[56px] bg-blush p-10">
            <h1 className="text-[1.75rem] leading-snug font-bold text-oxblood">
              {t("Không tìm thấy bài viết", "Article not found")}
            </h1>
            <p className="mt-2 leading-relaxed">
              {t(
                "Bài viết có thể đã được đổi đường dẫn hoặc gỡ xuống.",
                "It may have moved or been taken down.",
              )}
            </p>
            <Link href="/blog" className="btn focus-ring mt-6">
              {t("Xem tất cả tin tức", "See all news")}
            </Link>
          </div>
        )}

        {state.status === "ready" && <Article post={state.post} />}
      </div>

      {others.length > 0 && (
        <section className="rounded-tl-[72px] bg-rose py-16 min-[900px]:rounded-tl-[160px] min-[900px]:py-24">
          <div className="wrap">
            <h2 className="text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.1] font-bold text-wine">
              {t("Đọc tiếp", "Keep reading")}
            </h2>
            <div className="mt-12 grid gap-x-10 gap-y-16 min-[620px]:grid-cols-2 min-[1000px]:grid-cols-3">
              {others.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}
    </SitePage>
  );
}

function Article({ post }: { post: BlogPost }) {
  const t = useT();
  const paragraphs = Array.isArray(post.content) ? post.content : [post.content];

  return (
    <article className="mt-6">
      <h1 className="max-w-[22ch] text-[clamp(2rem,5.2vw,4.25rem)] leading-[1.15] font-bold text-balance text-oxblood">
        {post.title}
      </h1>
      <p className="mt-6 font-medium">{post.date}</p>

      <Cover
        src={post.coverImage}
        priority
        sizes="(max-width: 1240px) 100vw, 1240px"
        className="mt-10 aspect-[16/10] rounded-3xl rounded-tl-[72px] min-[900px]:aspect-[2/1] min-[900px]:rounded-tl-[160px]"
      />

      <div className="mx-auto mt-12 max-w-[66ch] space-y-6 font-read text-[1.1875rem] leading-[1.75] min-[900px]:mt-16 [&>p:first-child]:text-[1.4375rem] [&>p:first-child]:leading-[1.6] [&>p:first-child]:text-oxblood">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
        {post.recapLink?.targetSlug && (
          <p className="pt-4 font-display text-[1.0625rem]">
            {t("Bài liên quan:", "Related:")}{" "}
            <Link href={`/blog/${post.recapLink.targetSlug}`} className="prose-link">
              {post.recapLink.text}
            </Link>
          </p>
        )}
      </div>
    </article>
  );
}
