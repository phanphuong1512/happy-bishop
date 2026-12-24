"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useT } from "@/components/site/shared";
import type { BlogPost } from "./data";

type Status = "loading" | "ready" | "error";

export function useBlogPosts() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/blogs")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((body: { data?: BlogPost[] }) => {
        if (cancelled) return;
        setPosts(body.data ?? []);
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Blog list fetch failed:", error);
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  return { posts, status, retry };
}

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
  return (
    <div className={`checker relative overflow-hidden bg-blush [--sq-dark:#f6c3b8] [--sq-light:#fde4d6] [--sq:96px] ${className}`}>
      {src && failedSrc !== src && (
        <Image
          src={src}
          alt=""
          fill
          priority={priority}
          sizes={sizes}
          onError={() => setFailedSrc(src)}
          className="object-cover"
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
      <h3 className="mt-5 text-[1.375rem] leading-snug font-bold text-wine">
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

export function LoadError({ onRetry }: { onRetry: () => void }) {
  const t = useT();
  return (
    <div role="alert" className="max-w-[52ch] rounded-3xl rounded-tl-[56px] bg-blush p-10">
      <h2 className="text-[1.5rem] leading-snug font-bold text-oxblood">
        {t("Chưa tải được bài viết", "The articles did not load")}
      </h2>
      <p className="mt-2 leading-relaxed">
        {t("Kiểm tra kết nối mạng rồi thử lại.", "Check your connection, then try again.")}
      </p>
      <button type="button" onClick={onRetry} className="btn focus-ring mt-6">
        {t("Tải lại", "Try again")}
      </button>
    </div>
  );
}
