"use client";

import Link from "next/link";
import { links, useT } from "./shared";

export function SiteFooter() {
  const t = useT();
  const linkClass =
    "focus-ring inline-flex min-h-[40px] items-center rounded-sm decoration-2 underline-offset-4 hover:underline";

  return (
    <footer className="on-dark bg-oxblood text-cream">
      <div
        className="checker h-10 [--sq-dark:#8e2b2b] [--sq-light:#eb979b] [--sq:80px]"
        aria-hidden="true"
      />
      <div className="wrap grid gap-10 pt-14 pb-12 min-[600px]:grid-cols-2 min-[900px]:grid-cols-[1.5fr_1fr_1fr]">
        <div className="min-[600px]:max-[899px]:col-span-2">
          <p className="font-round text-[1.5rem] leading-none tracking-[0.7em] text-[#ffb3ad] lowercase">
            happy
          </p>
          <p className="mt-2 font-display text-[clamp(2.5rem,6vw,4rem)] leading-none font-bold tracking-[0.1em]">
            BISHOPS
          </p>
          <p className="mt-5 max-w-[36ch] font-read text-[1.0625rem] leading-relaxed">
            {t(
              "Cộng đồng cờ vua thân thiện tại Hà Nội, dành cho mọi trình độ và độ tuổi.",
              "A friendly chess community in Hanoi, for every level and every age.",
            )}
          </p>
        </div>

        <div>
          <h2 className="text-[1.125rem] font-bold">{t("Sinh hoạt hàng tuần", "Weekly meetup")}</h2>
          <p className="mt-3 leading-relaxed">
            {t("Thứ Tư, 19h30 – 22h30", "Wednesdays, 7:30 – 10:30 PM")}
            <br />
            Urban Station Coffee
            <br />
            {t("số 7 ngõ 82 phố Phạm Ngọc Thạch", "No. 7, Alley 82, Pham Ngoc Thach Street")}
          </p>
          <a href={links.map} target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-1 font-bold`}>
            {t("Xem bản đồ", "Open map")}
          </a>
        </div>

        <nav aria-label={t("Chân trang", "Footer")}>
          <h2 className="text-[1.125rem] font-bold">{t("Khám phá", "Explore")}</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-6">
            <li><Link className={linkClass} href="/su-kien/giai-dau">{t("Giải đấu", "Tournaments")}</Link></li>
            <li><a className={linkClass} href={links.zalo} target="_blank" rel="noopener noreferrer">{t("Nhóm Zalo", "Zalo group")}</a></li>
            <li><Link className={linkClass} href="/su-kien/workshop">Workshop</Link></li>
            <li><a className={linkClass} href={links.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>
            <li><Link className={linkClass} href="/blog">{t("Tin tức", "News")}</Link></li>
            <li><Link className={linkClass} href="/lien-he">{t("Liên hệ", "Contact")}</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
