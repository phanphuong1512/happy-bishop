"use client";

import Link from "next/link";
import { PageHero, SitePage } from "@/components/site/page";
import { useLanguage } from "@/context/language-context";
import { useT } from "@/components/site/shared";
import { workshops } from "../data";
import { EventDate, EventSection, Facts } from "../parts";

export function WorkshopsView() {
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
        {workshops.map((event) => (
          <article key={event.id} id={event.slug} className="scroll-mt-8">
            <div className="grid gap-x-16 gap-y-8 min-[1000px]:grid-cols-[1fr_1fr]">
              <div>
                <EventDate date={event.date} className="text-[clamp(3rem,7vw,5rem)] text-ruby" />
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

            <div className="mt-8 grid gap-x-16 min-[1000px]:grid-cols-[1fr_1fr]">
              <div>
                <EventSection title={t("Giới thiệu", "About the workshop")}>
                  {event.intro.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </EventSection>
                <EventSection title={t("Khoảnh khắc của workshop", "Highlights")}>
                  <p>{event.highlightsText}</p>
                </EventSection>
              </div>

              <section className="on-dark mt-10 self-start rounded-3xl rounded-tl-[72px] bg-oxblood px-7 py-12 text-cream min-[900px]:p-14">
                <h3 className="text-[1.625rem] leading-snug font-bold">
                  {t("Nội dung workshop", "What we covered")}
                </h3>
                <p className="mt-4 font-read text-[1.0625rem] leading-[1.65]">
                  {t(
                    "Workshop diễn ra trong không khí cởi mở và tương tác, bắt đầu bằng một hoạt động ice breaker nhẹ nhàng để các thành viên làm quen với nhau trước khi bước vào phần nội dung chính. Trong buổi workshop, các CLB đã cùng tìm hiểu:",
                    "The session was open and interactive, starting with a light ice-breaker so members could get to know each other. The clubs then explored:",
                  )}
                </p>
                <ul className="mt-6 space-y-4 text-[1.125rem] leading-snug font-medium">
                  {event.contents.map((item) => (
                    <li key={item} className="flex items-start gap-4">
                      <span className="mt-[0.35em] size-3 shrink-0 rotate-45 bg-coral" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 font-read text-[1.0625rem] leading-[1.65]">
                  {t(
                    "Buổi workshop kết thúc bằng một minigame tổng hợp kiến thức, mang lại không khí vui vẻ và giúp các thành viên ôn lại những nội dung vừa học.",
                    "It wrapped up with a quiz-style minigame that kept things fun and helped everyone review what they had learned.",
                  )}
                </p>
              </section>
            </div>
          </article>
        ))}
      </div>
    </SitePage>
  );
}
