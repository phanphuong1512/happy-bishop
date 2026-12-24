"use client";

import Link from "next/link";
import { PageHero, SitePage } from "@/components/site/page";
import { links, useNextMeetup, useT } from "@/components/site/shared";
import type { EventItem } from "./data";
import { EventDate, EventsNotice, Upcoming } from "./parts";

export function EventsView({ events, today }: { events: EventItem[] | null; today: string }) {
  const t = useT();
  const meetup = useNextMeetup();
  const tournaments = events?.filter(({ type }) => type === "tournament");
  const workshops = events?.filter(({ type }) => type === "workshop");
  const h2 = "text-[clamp(2.25rem,5vw,4rem)] leading-[1.1] font-bold text-oxblood";

  return (
    <SitePage>
      <PageHero
        title={t("Sự kiện", "Events")}
        piece="rook"
        lead={t(
          "Giao lưu mỗi thứ Tư, giải đấu phong trào và workshop, hợp với cả người mới bắt đầu.",
          "Meetups every Wednesday, grassroots tournaments and workshops. Beginners are welcome too.",
        )}
      />

      <section className="wrap" aria-labelledby="next-meetup">
        <div className="on-dark grid overflow-hidden rounded-3xl rounded-tl-[72px] bg-oxblood text-cream min-[900px]:grid-cols-[auto_1fr_auto] min-[900px]:rounded-tl-[96px]">
          <div className="flex min-h-[150px] items-center justify-center bg-ruby px-12 py-8 min-[900px]:min-w-[290px]">
            {meetup ? (
              <EventDate date={meetup} className="text-center text-[clamp(3.25rem,6vw,4.5rem)]" />
            ) : (
              <span className="text-[2.25rem] font-bold">{t("Thứ Tư", "Wednesday")}</span>
            )}
          </div>
          <div className="px-7 py-9 min-[900px]:px-12">
            <h2 id="next-meetup" className="text-[clamp(1.5rem,3vw,2.125rem)] leading-tight font-bold text-balance">
              {t("Buổi giao lưu thứ Tư tới", "Next Wednesday meetup")}
            </h2>
            <p className="mt-3 text-[1.0625rem] leading-relaxed">
              {t("19h30 – 22h30", "7:30 – 10:30 PM")}
              <br />
              Urban Station Coffee,{" "}
              {t("số 7 ngõ 82 phố Phạm Ngọc Thạch", "No. 7, Alley 82, Pham Ngoc Thach Street")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-7 pb-9 min-[900px]:flex-col min-[900px]:items-stretch min-[900px]:justify-center min-[900px]:py-9 min-[900px]:pr-12 min-[900px]:pl-0">
            <a
              href={links.map}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex min-h-[48px] items-center justify-center rounded-full bg-cream px-6 font-bold text-oxblood hover:bg-[#ffd9cf]"
            >
              {t("Xem đường đi", "Get directions")}
            </a>
            <a
              href={links.zalo}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex min-h-[44px] items-center justify-center font-bold underline underline-offset-4"
            >
              {t("Hỏi trên nhóm Zalo", "Ask in the Zalo group")}
            </a>
          </div>
        </div>
      </section>

      <section className="wrap py-20 min-[900px]:py-28">
        <div className="grid items-end gap-x-16 gap-y-4 min-[900px]:grid-cols-[auto_1fr]">
          <h2 className={h2}>{t("Giải đấu", "Tournaments")}</h2>
          <p className="max-w-[62ch] font-read text-[1.125rem] leading-relaxed italic">
            {t(
              "Các giải đấu do Happy Bishops tổ chức dành cho cộng đồng người chơi phong trào tại Hà Nội, bao gồm giải đấu hàng tháng và một số giải đặc biệt trong năm.",
              "Tournaments for amateur players in Hanoi: monthly events plus a few special cups through the year.",
            )}
          </p>
        </div>

        {!tournaments?.length && <EventsNotice failed={!tournaments} />}
        <ul className="mt-10 border-t-2 border-oxblood empty:hidden">
          {tournaments?.map((event) => (
            <li key={event.id} className="border-b border-oxblood/30">
              <Link
                href={`/su-kien/giai-dau#${event.slug}`}
                className="focus-ring group grid grid-cols-[92px_1fr] gap-x-5 gap-y-2 py-7 transition-[background-color,padding] duration-200 hover:bg-blush min-[900px]:grid-cols-[170px_1.5fr_1fr] min-[900px]:items-center min-[900px]:gap-x-10 min-[900px]:hover:px-6"
              >
                <EventDate date={event.date} className="text-[1.75rem] text-ruby min-[900px]:text-[2.75rem]" />
                <div>
                  {event.date >= today && <Upcoming />}
                  <h3 className="text-[1.25rem] leading-snug font-bold text-balance text-oxblood min-[900px]:text-[1.625rem]">
                    {event.shortTitle}
                  </h3>
                  {event.format && <p className="mt-1.5 leading-snug">{event.format}</p>}
                </div>
                <div className="col-start-2 leading-snug min-[900px]:col-start-3">
                  <p>{event.participants}</p>
                  {event.results.first && (
                    <p className="mt-1.5">
                      {t("Vô địch:", "Winner:")}{" "}
                      <strong className="text-oxblood">{event.results.first}</strong>
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/su-kien/giai-dau" className="btn focus-ring mt-10">
          {t("Đọc về các giải đấu", "Read about the tournaments")}
        </Link>
      </section>

      <section className="rounded-tl-[72px] bg-rose py-16 min-[900px]:rounded-tl-[160px] min-[900px]:py-24">
        <div className="wrap grid gap-12 min-[900px]:grid-cols-[1fr_1.15fr] min-[900px]:gap-20">
          <div>
            <h2 className="text-[clamp(2.25rem,5vw,4rem)] leading-[1.1] font-bold text-wine">Workshop</h2>
            <p className="mt-5 max-w-[52ch] font-read text-[1.125rem] leading-relaxed">
              {t(
                "Các buổi chia sẻ và workshop nhỏ về cờ vua và cách tổ chức giải đấu, dành cho những người muốn tìm hiểu sâu hơn về hoạt động trong cộng đồng.",
                "Small sessions on chess and on running tournaments, for anyone who wants to go deeper into how the community works.",
              )}
            </p>
          </div>
          <ul className="space-y-4">
            {!workshops?.length && (
              <li>
                <EventsNotice failed={!workshops} />
              </li>
            )}
            {workshops?.map((event) => (
              <li key={event.id}>
                <Link
                  href={`/su-kien/workshop#${event.slug}`}
                  className="focus-ring group block rounded-2xl rounded-tl-[56px] bg-cream p-8 min-[900px]:p-11"
                >
                  <EventDate date={event.date} className="text-[2.25rem] text-ruby" />
                  {event.date >= today && (
                    <div className="mt-6 -mb-3">
                      <Upcoming />
                    </div>
                  )}
                  <h3 className="mt-6 text-[1.5rem] leading-snug font-bold text-balance text-oxblood decoration-coral decoration-2 underline-offset-4 group-hover:underline">
                    {event.shortTitle}
                  </h3>
                  <p className="mt-2 leading-relaxed">{event.participants}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SitePage>
  );
}
