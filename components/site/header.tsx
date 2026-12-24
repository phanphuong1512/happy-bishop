"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLanguage, type Language } from "@/context/language-context";
import { ExternalLink } from "lucide-react";
import { assets, links, useT } from "./shared";

const navItems: { href: string; vi: string; en: string; external?: boolean }[] = [
  { href: "/", vi: "Trang chủ", en: "Home" },
  { href: "/gioi-thieu", vi: "Giới thiệu", en: "About" },
  { href: "/su-kien", vi: "Sự kiện", en: "Events" },
  { href: "/blog", vi: "Tin tức", en: "News" },
  { href: links.learn, vi: "Học cờ", en: "Study chess", external: true },
  { href: "/#cong-dong", vi: "Cộng đồng", en: "Community" },
  { href: "/lien-he", vi: "Liên hệ", en: "Contact" },
];

const newTab = { target: "_blank", rel: "noopener noreferrer" };

function NewTabMark() {
  const t = useT();
  return (
    <>
      <ExternalLink className="ml-[0.35em] inline size-[0.85em] shrink-0" strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">{t("(mở tab mới)", "(opens in a new tab)")}</span>
    </>
  );
}

const languages: Language[] = ["VIE", "ENG"];

export function SiteHeader() {
  const { language, setLanguage } = useLanguage();
  const t = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="on-dark relative z-40 grid min-h-[82px] grid-cols-1 items-center pb-4 max-[680px]:min-h-[68px] max-[680px]:pb-3">
      <div
        className="col-start-1 row-start-1 h-[52px] w-full rounded-2xl bg-linear-to-r from-[#f18a8a] via-[#f78181] to-[#ee7b7b] shadow-[0_10px_20px_rgba(158,26,51,0.12)] max-[680px]:h-[44px]"
        aria-hidden="true"
      />

      <Link
        href="/"
        prefetch={false}
        className="focus-ring col-start-1 row-start-1 z-30 ml-[0.8rem] inline-flex w-fit max-[680px]:ml-[0.6rem]"
        aria-label={t("Trang chủ", "Home")}
      >
        <Image
          src={assets.logo}
          alt="Happy Bishops logo"
          width={90}
          height={106}
          priority
          className="h-auto w-[52px] max-[680px]:w-[44px]"
        />
      </Link>

      <nav
        className="col-start-1 row-start-1 z-20 flex min-h-[52px] items-center justify-center gap-[clamp(0.85rem,2vw,2.4rem)] pr-[12.8rem] pl-[9.8rem] max-[1080px]:pr-[11rem] max-[1080px]:pl-[5rem] max-[899px]:hidden"
        aria-label={t("Điều hướng chính", "Main navigation")}
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            prefetch={false}
            {...(item.external && newTab)}
            aria-current={isCurrent(item.href) ? "page" : undefined}
            className="focus-ring inline-flex min-h-[44px] items-center rounded-sm text-[1.08rem] leading-[1.1] font-bold tracking-[0.01em] whitespace-nowrap text-white decoration-2 underline-offset-[6px] hover:underline aria-[current=page]:underline max-[1080px]:text-[1rem]"
          >
            {t(item.vi, item.en)}
            {item.external && <NewTabMark />}
          </Link>
        ))}
      </nav>

      <div
        className="col-start-1 row-start-1 z-20 mr-[0.8rem] grid min-h-[52px] [grid-template-columns:4.2rem_3px_4.2rem] items-center gap-x-[0.28rem] justify-self-end max-[899px]:hidden"
        role="group"
        aria-label={t("Ngôn ngữ", "Language")}
      >
        {languages.map((code, index) => (
          <button
            key={code}
            type="button"
            aria-pressed={language === code}
            onClick={() => setLanguage(code)}
            className={`focus-ring inline-flex w-full cursor-pointer items-center justify-center rounded-xl border-2 px-[0.42rem] py-[0.25rem] text-[1rem] leading-none font-bold text-white transition-colors duration-200 ${
              index === 0 ? "col-start-1" : "col-start-3"
            } ${language === code ? "border-white bg-white/10" : "border-transparent"}`}
          >
            {code}
          </button>
        ))}
        <span
          className="col-start-2 row-start-1 block h-[31px] w-[3px] rounded-full bg-white/95"
          aria-hidden="true"
        />
      </div>

      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen(!open)}
        className="focus-ring col-start-1 row-start-1 z-30 mr-[0.4rem] hidden w-[44px] cursor-pointer flex-col items-center justify-center gap-[6px] justify-self-end rounded-lg max-[899px]:flex"
        aria-label={open ? t("Đóng menu", "Close menu") : t("Mở menu", "Open menu")}
        aria-expanded={open}
        aria-controls="site-menu"
      >
        {["translate-y-[8px] rotate-45", "opacity-0", "-translate-y-[8px] -rotate-45"].map(
          (whenOpen) => (
            <span
              key={whenOpen}
              className={`block h-[2px] w-[24px] bg-white transition-all duration-300 ${open ? whenOpen : ""}`}
              aria-hidden="true"
            />
          ),
        )}
      </button>

      {open && (
        <div className="min-[900px]:hidden">
          <div
            className="fixed inset-0 -z-10 bg-wine/50"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            id="site-menu"
            className="absolute top-[60px] right-0 w-full max-w-[380px] overflow-hidden rounded-3xl rounded-tl-[72px] bg-oxblood pt-6 text-cream shadow-[0_24px_50px_rgba(60,5,10,0.4)]"
          >
            <nav className="flex flex-col" aria-label={t("Điều hướng chính", "Main navigation")}>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  {...(item.external && newTab)}
                  onClick={() => setOpen(false)}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className="px-9 py-3 text-[1.5rem] leading-tight font-bold hover:bg-white/10 focus-visible:bg-white/15 focus-visible:outline-none aria-[current=page]:text-[#ffb3ad]"
                >
                  {t(item.vi, item.en)}
                  {item.external && <NewTabMark />}
                </Link>
              ))}
            </nav>
            <div
              className="mt-4 grid grid-cols-2 gap-3 bg-wine/45 px-6 py-5"
              role="group"
              aria-label={t("Ngôn ngữ", "Language")}
            >
              {languages.map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={language === code}
                  onClick={() => {
                    setLanguage(code);
                    setOpen(false);
                  }}
                  className={`focus-ring cursor-pointer rounded-xl border-2 text-base font-bold ${
                    language === code
                      ? "border-cream bg-cream text-oxblood"
                      : "border-cream/40 text-cream"
                  }`}
                >
                  {code === "VIE" ? "Tiếng Việt" : "English"}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
