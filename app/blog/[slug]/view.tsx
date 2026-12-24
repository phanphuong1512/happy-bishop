"use client";

import Link from "next/link";
import { SitePage } from "@/components/site/page";
import { useT } from "@/components/site/shared";
import type { BlogPost } from "../data";
import { Cover, LoadError, PostCard } from "../parts";

/** `post` is null when the article could not be loaded. */
export function PostView({ post, others }: { post: BlogPost | null; others: BlogPost[] }) {
  const t = useT();

  return (
    <SitePage>
      <div className="wrap pt-6 pb-20 min-[900px]:pt-10 min-[900px]:pb-28">
        <Link href="/blog" className="prose-link inline-flex min-h-[44px] items-center">
          {t("Tất cả tin tức", "All news")}
        </Link>

        {post ? (
          <Article post={post} />
        ) : (
          <div className="mt-8">
            <LoadError />
          </div>
        )}
      </div>

      {others.length > 0 && (
        <section className="band bg-rose">
          <div className="wrap">
            <h2 className="t-h2 text-wine">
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
      <h1 className="max-w-[26ch] text-[clamp(2rem,4.6vw,3.75rem)] leading-[1.15] font-bold text-balance text-oxblood">
        {post.title}
      </h1>
      <p className="mt-6 font-medium">{post.date}</p>

      <Cover
        src={post.coverImage}
        priority
        sizes="(max-width: 1240px) 100vw, 1240px"
        className="mt-10 aspect-[16/10] rounded-3xl rounded-tl-[72px] min-[900px]:aspect-[21/9] min-[900px]:rounded-tl-[160px]"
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
