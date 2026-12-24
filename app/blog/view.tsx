"use client";

import Link from "next/link";
import { PageHero, SitePage } from "@/components/site/page";
import { links, useT } from "@/components/site/shared";
import { Cover, LoadError, PostCard, useBlogPosts } from "./parts";

/** Column counts that never leave a single card alone on the last row. */
const olderColumns: Record<number, string> = {
  2: "",
  4: "min-[1000px]:grid-cols-4 min-[1000px]:gap-x-7",
  8: "min-[1000px]:grid-cols-4 min-[1000px]:gap-x-7",
};

export function BlogView() {
  const t = useT();
  const { posts, status, retry } = useBlogPosts();
  const [latest, ...older] = posts;

  return (
    <SitePage>
      <PageHero
        title={t("Tin tức", "News")}
        piece="pawn"
        lead={t(
          "Diễn biến giải đấu, kết quả và những câu chuyện từ cộng đồng Happy Bishops.",
          "Tournament reports, results and stories from the Happy Bishops community.",
        )}
      />

      <div className="wrap pb-20 min-[900px]:pb-28">
        {status === "loading" && (
          <div role="status" className="grid items-center gap-8 min-[900px]:grid-cols-[1.4fr_1fr] min-[900px]:gap-14">
            <span className="sr-only">{t("Đang tải bài viết", "Loading articles")}</span>
            <div className="skeleton aspect-[16/10] rounded-3xl!" />
            <div className="space-y-4">
              <div className="skeleton h-10" />
              <div className="skeleton h-10 w-4/5" />
              <div className="skeleton mt-8 h-24" />
            </div>
          </div>
        )}

        {status === "error" && <LoadError onRetry={retry} />}

        {status === "ready" && !latest && (
          <div className="max-w-[52ch] rounded-3xl rounded-tl-[56px] bg-blush p-10">
            <h2 className="text-[1.5rem] leading-snug font-bold text-oxblood">
              {t("Chưa có bài viết nào", "No articles yet")}
            </h2>
            <p className="mt-2 leading-relaxed">
              {t("Theo dõi fanpage để biết tin mới nhất.", "Follow our page for the latest news.")}
            </p>
            <a href={links.facebook} target="_blank" rel="noopener noreferrer" className="btn focus-ring mt-6">
              {t("Mở fanpage Facebook", "Open Facebook page")}
            </a>
          </div>
        )}

        {latest && (
          <article className="group relative grid items-center gap-8 min-[900px]:grid-cols-[1.4fr_1fr] min-[900px]:gap-14">
            <Cover
              src={latest.coverImage}
              priority
              sizes="(max-width: 900px) 100vw, 720px"
              className="aspect-[16/10] rounded-3xl rounded-tl-[72px] min-[900px]:rounded-tl-[120px]"
            />
            <div>
              <p className="font-medium">{latest.date}</p>
              <h2 className="mt-3 t-h3 text-oxblood">
                <Link
                  href={`/blog/${latest.slug}`}
                  className="decoration-coral decoration-3 underline-offset-6 group-hover:underline after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-8 focus-visible:after:outline-ruby"
                >
                  {latest.title}
                </Link>
              </h2>
              <p className="mt-5 font-read text-[1.1875rem] leading-relaxed">{latest.summary}</p>
            </div>
          </article>
        )}
      </div>

      {older.length > 0 && (
        <section className="band bg-rose">
          <div className="wrap">
            <h2 className="t-h2 text-wine">
              {t("Bài trước đó", "Earlier stories")}
            </h2>
            <div className={`mt-12 grid gap-x-10 gap-y-16 min-[620px]:grid-cols-2 ${olderColumns[older.length] ?? "min-[1000px]:grid-cols-3"}`}>
              {older.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}
    </SitePage>
  );
}
