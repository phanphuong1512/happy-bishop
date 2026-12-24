"use client";

import Link from "next/link";
import { PageHero, SitePage } from "@/components/site/page";
import { useLanguage } from "@/context/language-context";
import { useT } from "@/components/site/shared";
import { Cover } from "@/app/blog/parts";
import type { EventItem } from "../data";
import { EventDate, EventLinks, EventSection, EventsNotice, Facts, Upcoming } from "../parts";

export function WorkshopsView({ events, today }: { events: EventItem[] | null; today: string }) {
  const t = useT();
  const { language } = useLanguage();

  return (
    <SitePage>
      <PageHero
        title={t("Workshop", "Workshops")}
        piece="rook"
        lead={
          <>
            {t(
              "Các buổi chia sẻ kiến thức, kỹ năng tổ chức và trọng tài cờ vua do Happy Bishops thực hiện.",
              "Sessions on chess knowledge, running events and arbiting, hosted by Happy Bishops.",
            )}
            {language === "ENG" && " Event write-ups are in Vietnamese."}
          </>
        }
      >
        <Link href="/su-kien" className="prose-link">
          {t("Xem tất cả sự kiện", "See all events")}
        </Link>
      </PageHero>

      <div className="wrap space-y-28 py-10 min-[900px]:py-20">
        {!events?.length && <EventsNotice failed={!events} />}
        {events?.map((event) => (
          <article key={event.id} id={event.slug} className="scroll-mt-8">
            <div className="grid gap-x-16 gap-y-8 min-[1000px]:grid-cols-[1fr_1fr]">
              <div>
                <EventDate date={event.date} className="text-[clamp(3rem,7vw,5rem)] text-ruby" />
                {event.date >= today && (
                  <div className="mt-6 -mb-3">
                    <Upcoming />
                  </div>
                )}
                <h2 className="mt-6 text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.2] font-bold text-balance text-oxblood">
                  {event.title}
                </h2>
              </div>
              <div className="self-end">
                <Facts
                  items={[
                    [t("Thời gian", "Time"), event.time],
                    [t("Hình thức", "Format"), event.format],
                    [t("Địa điểm", "Venue"), event.location],
                    [t("Số người tham gia", "Participants"), event.participants],
                  ]}
                />
              </div>
            </div>

            {event.coverImage && (
              <Cover src={event.coverImage} sizes="(min-width: 1000px) 900px, 100vw" className="mt-8 aspect-[16/9] rounded-3xl rounded-tl-[72px]" />
            )}

            <div className="mt-8 grid gap-x-16 min-[1000px]:grid-cols-[1fr_1fr]">
              <div>
                {event.intro.length > 0 && (
                  <EventSection title={t("Giới thiệu", "About the workshop")}>
                    {event.intro.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </EventSection>
                )}
                {event.highlightsText && (
                  <EventSection title={t("Khoảnh khắc của workshop", "Highlights")}>
                    <p>{event.highlightsText}</p>
                  </EventSection>
                )}
                <EventLinks links={event.links} />
              </div>

              {(event.contentsIntro || event.contents.length > 0 || event.contentsOutro) && (
              <section className="on-dark mt-10 self-start rounded-3xl rounded-tl-[72px] bg-oxblood px-7 py-12 text-cream min-[900px]:p-14">
                <h3 className="text-[1.625rem] leading-snug font-bold">
                  {t("Nội dung workshop", "What we covered")}
                </h3>
                {event.contentsIntro && (
                  <p className="mt-4 font-read text-[1.0625rem] leading-[1.65]">{event.contentsIntro}</p>
                )}
                <ul className="mt-6 space-y-4 text-[1.125rem] leading-snug font-medium empty:hidden">
                  {event.contents.map((item, index) => (
                    <li key={index} className="flex items-start gap-4">
                      <span className="mt-[0.35em] size-3 shrink-0 rotate-45 bg-coral" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                {event.contentsOutro && (
                  <p className="mt-6 font-read text-[1.0625rem] leading-[1.65]">{event.contentsOutro}</p>
                )}
              </section>
              )}
            </div>
          </article>
        ))}
      </div>
    </SitePage>
  );
}
