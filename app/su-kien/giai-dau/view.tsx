"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHero, SitePage } from "@/components/site/page";
import { useLanguage } from "@/context/language-context";
import { useT } from "@/components/site/shared";
import { tournaments } from "../data";
import { EventDate, EventSection, Facts, Podium } from "../parts";

/** The event whose article currently sits in the upper part of the screen. */
function useCurrentEvent() {
  const [current, setCurrent] = useState(tournaments[0].slug);

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      const passed = tournaments.filter(({ slug }) => {
        const article = document.getElementById(slug);
        return article !== null && article.getBoundingClientRect().top <= line;
      });
      setCurrent((passed.at(-1) ?? tournaments[0]).slug);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return current;
}

export function TournamentsView() {
  const t = useT();
  const { language } = useLanguage();
  const current = useCurrentEvent();

  return (
    <SitePage>
      <PageHero
        title={t("Giải đấu", "Tournaments")}
        piece="rook"
        lead={
          <>
            {t(
              "Các giải đấu do Happy Bishops tổ chức cho cộng đồng cờ vua phong trào tại Hà Nội.",
              "Tournaments organised by Happy Bishops for Hanoi’s amateur chess community.",
            )}
            {language === "ENG" && " Event write-ups are in Vietnamese."}
          </>
        }
      >
        <Link href="/su-kien" className="prose-link">
          {t("Xem tất cả sự kiện", "See all events")}
        </Link>
      </PageHero>

      <div className="smooth-anchors wrap grid gap-x-20 py-10 min-[1000px]:grid-cols-[250px_minmax(0,1fr)] min-[1000px]:py-16">
        <nav
          aria-label={t("Danh sách giải đấu", "Tournament list")}
          className="self-start max-[999px]:mb-14 min-[1000px]:sticky min-[1000px]:top-8"
        >
          <ul>
            {tournaments.map((event) => (
              <li key={event.id}>
                <a
                  href={`#${event.slug}`}
                  aria-current={current === event.slug ? "true" : undefined}
                  className="focus-ring block rounded-xl px-4 py-2.5 leading-snug hover:bg-blush aria-[current=true]:font-bold min-[1000px]:aria-[current=true]:bg-oxblood min-[1000px]:aria-[current=true]:text-cream max-[999px]:aria-[current=true]:font-normal"
                >
                  {event.shortTitle}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-24 min-[900px]:space-y-36">
          {tournaments.map((event) => (
            <article key={event.id} id={event.slug} className="scroll-mt-8">
              <EventDate date={event.date} className="text-[clamp(3rem,7vw,5rem)] text-ruby" />
              <h2 className="mt-6 max-w-[24ch] text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.2] font-bold text-balance text-oxblood">
                {event.title}
              </h2>
              <div className="mt-8">
                <Facts
                  items={[
                    [t("Thời gian", "Time"), event.time],
                    [t("Thể thức", "Format"), event.format],
                    [t("Địa điểm", "Venue"), event.location],
                    [t("Số người tham gia", "Players"), event.participants],
                  ]}
                />
              </div>

              {event.results && (
                <section className="mt-12">
                  <h3 className="mb-6 text-[1.375rem] leading-snug font-bold text-oxblood">
                    {t("Kết quả", "Results")}
                  </h3>
                  <Podium results={event.results} />
                  {(event.results.femaleBest || event.sidePrizes) && (
                    <ul className="mt-6 space-y-1.5 leading-relaxed">
                      {event.results.femaleBest && (
                        <li>
                          {t("Kỳ thủ nữ xuất sắc nhất:", "Best female player:")} {event.results.femaleBest}
                        </li>
                      )}
                      {event.sidePrizes?.map((prize) => (
                        <li key={prize}>{prize}</li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              <EventSection title={t("Về giải đấu", "About the tournament")}>
                {event.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </EventSection>

              {event.highlightsText && (
                <EventSection title={t("Khoảnh khắc của giải đấu", "Highlights")}>
                  <p>{event.highlightsText}</p>
                </EventSection>
              )}

              {(event.workshopLink || event.drawLink) && (
                <p className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
                  {event.workshopLink && (
                    <Link href={event.workshopLink} className="prose-link">
                      {t("Đọc về workshop trước giải", "Read about the pre-event workshop")}
                    </Link>
                  )}
                  {event.drawLink && (
                    <Link href={event.drawLink} className="prose-link">
                      {t("Xem kết quả chia bảng đấu", "See the group draw")}
                    </Link>
                  )}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </SitePage>
  );
}
