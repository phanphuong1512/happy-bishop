"use client";

import Link from "next/link";
import { PageHero, SitePage } from "@/components/site/page";
import { useT } from "@/components/site/shared";

export default function NotFound() {
  const t = useT();
  return (
    <SitePage>
      <PageHero
        title={t("Nước đi không hợp lệ", "Illegal move")}
        piece="pawn"
        lead={t(
          "Trang này không tồn tại hoặc đã được chuyển đi (lỗi 404).",
          "This page does not exist or has moved (error 404).",
        )}
      >
        <Link href="/" className="btn focus-ring">
          {t("Về trang chủ", "Go to homepage")}
        </Link>
        <Link href="/su-kien" className="btn btn-quiet focus-ring">
          {t("Xem sự kiện", "See events")}
        </Link>
      </PageHero>
    </SitePage>
  );
}
