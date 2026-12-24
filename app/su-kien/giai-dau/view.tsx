"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHero, SitePage } from "@/components/site/page";
import { useLanguage } from "@/context/language-context";
import { useT } from "@/components/site/shared";
import { Cover } from "@/app/blog/parts";
import type { EventItem } from "../data";
import { EventDate, EventLinks, EventSection, EventsNotice, Facts, Podium, Upcoming } from "../parts";

/** The event whose article currently sits in the upper part of the screen. */
function useCurrentEvent(events: EventItem[]) {
  const [current, setCurrent] = useState(events[0]?.slug);

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      const passed = events.filter(({ slug }) => {
        const article = document.getElementById(slug);
        return article !== null && article.getBoundingClientRect().top <= line;
      });
      setCurrent((passed.at(-1) ?? events[0])?.slug);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [events]);

  return current;
}

const none: EventItem[] = [];

export function TournamentsView({ events, today }: { events: EventItem[] | null; today: string }) {
  const tournaments = events ?? none;
  const t = useT();
  const { language } = useLanguage();
  const current = useCurrentEvent(tournaments);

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

      {tournaments.length === 0 && (
        <div className="wrap pb-20">
          <EventsNotice failed={!events} />
        </div>
      )}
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
              {event.date >= today && (
                <div className="mt-6 -mb-3">
                  <Upcoming />
                </div>
              )}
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

              {event.coverImage && (
                <Cover src={event.coverImage} sizes="(min-width: 1000px) 900px, 100vw" className="mt-8 aspect-[16/9] rounded-3xl rounded-tl-[72px]" />
              )}

              {(Object.values(event.results).some(Boolean) || event.sidePrizes.length > 0) && (
                <section className="mt-12">
                  <h3 className="mb-6 text-[1.375rem] leading-snug font-bold text-oxblood">
                    {t("Kết quả", "Results")}
                  </h3>
                  {(event.results.first || event.results.second || event.results.third) && (
                    <Podium results={event.results} />
                  )}
                  {(event.results.femaleBest || event.sidePrizes.length > 0) && (
                    <ul className="mt-6 space-y-1.5 leading-relaxed">
                      {event.results.femaleBest && (
                        <li>
                          {t("Kỳ thủ nữ xuất sắc nhất:", "Best female player:")} {event.results.femaleBest}
                        </li>
                      )}
                      {event.sidePrizes.map((prize) => (
                        <li key={prize}>{prize}</li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {event.intro.length > 0 && (
                <EventSection title={t("Về giải đấu", "About the tournament")}>
                  {event.intro.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </EventSection>
              )}

              {event.highlightsText && (
                <EventSection title={t("Khoảnh khắc của giải đấu", "Highlights")}>
                  <p>{event.highlightsText}</p>
                </EventSection>
              )}

              <EventLinks links={event.links} />
            </article>
          ))}
        </div>
      </div>
    </SitePage>
  );
}
