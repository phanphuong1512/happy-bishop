"use client";

import Link from "next/link";
import { SitePage } from "@/components/site/page";
import { useT } from "@/components/site/shared";

export default function ArticleNotFound() {
  const t = useT();
  return (
    <SitePage>
      <div className="wrap pt-10 pb-24 min-[900px]:pt-16">
        <div className="max-w-[52ch] rounded-3xl rounded-tl-[56px] bg-blush p-10">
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
      </div>
    </SitePage>
  );
}
