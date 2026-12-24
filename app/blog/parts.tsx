"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useT } from "@/components/site/shared";
import { coverWidths, resizedCover } from "@/lib/site";
import type { BlogPost } from "./data";

/** Cover photo; falls back to a board pattern when the image cannot load. */
export function Cover({
  src,
  className = "",
  sizes,
  priority = false,
}: {
  src: string;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const small = resizedCover(src, 800);
  return (
    <div className={`checker relative overflow-hidden bg-blush [--sq-dark:#f6c3b8] [--sq-light:#fde4d6] [--sq:96px] ${className}`}>
      {src && failedSrc !== src && (
        // eslint-disable-next-line @next/next/no-img-element -- sizes come from /api/cover
        <img
          key={src}
          // The photo may already have failed before React took over the page.
          ref={(image) => {
            if (image?.complete && !image.naturalWidth) setFailedSrc(src);
          }}
          src={small ?? src}
          srcSet={small ? coverWidths.map((w) => `${resizedCover(src, w)} ${w}w`).join(", ") : undefined}
          sizes={sizes}
          alt=""
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="absolute inset-0 size-full! object-cover"
        />
      )}
    </div>
  );
}

export function PostCard({ post }: { post: BlogPost }) {
  return (
    <article className="group relative">
      <Cover
        src={post.coverImage}
        sizes="(max-width: 680px) 100vw, 400px"
        className="aspect-[4/3] rounded-[24px]"
      />
      <h3 className="mt-5 text-[1.25rem] leading-snug font-bold text-wine">
        <Link
          href={`/blog/${post.slug}`}
          className="decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-[24px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-wine"
        >
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 font-read text-[1.0625rem] leading-relaxed">{post.summary}</p>
      <p className="mt-3 text-[0.9375rem] font-medium">{post.date}</p>
    </article>
  );
}

export function LoadError() {
  const t = useT();
  const router = useRouter();
  const [retrying, startRetry] = useTransition();
  return (
    <div role="alert" className="max-w-[52ch] rounded-3xl rounded-tl-[56px] bg-blush p-10">
      <h2 className="text-[1.5rem] leading-snug font-bold text-oxblood">
        {t("Chưa tải được bài viết", "The articles did not load")}
      </h2>
      <p className="mt-2 leading-relaxed">
        {t("Kiểm tra kết nối mạng rồi thử lại.", "Check your connection, then try again.")}
      </p>
      <button type="button" disabled={retrying} onClick={() => startRetry(() => router.refresh())} className="btn focus-ring mt-6">
        {retrying ? t("Đang tải", "Loading") : t("Tải lại", "Try again")}
      </button>
    </div>
  );
}
