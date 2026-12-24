"use client";

import Image from "next/image";
import Link from "next/link";
import { SitePage } from "@/components/site/page";
import { links } from "@/components/site/shared";
import { useEffect, useMemo, useRef, useState } from "react";

type Language = "VIE" | "ENG";

const heroBoardSrc = "https://assets.happybishops.com/hb-assets/hero.webp";
const floatingPawnSrc = "https://assets.happybishops.com/hb-assets/pawn.webp";
const floatingBishopSrc =
  "https://assets.happybishops.com/hb-assets/bishop.webp";
const galleryImg1 = "https://assets.happybishops.com/hb-assets/1.webp";
const galleryImg2 = "https://assets.happybishops.com/hb-assets/2.webp";
const galleryImg3 = "https://assets.happybishops.com/hb-assets/3.webp";
const galleryImg4 = "https://assets.happybishops.com/hb-assets/4.webp";
const galleryImg5 = "https://assets.happybishops.com/hb-assets/5.webp";
const galleryImg6 = "https://assets.happybishops.com/hb-assets/6.webp";
const viewMoreIconSrc = "/go_to_button.svg";
const scheduleCalendarIconSrc = "/calendar.svg";
const schedulePinIconSrc = "/map.svg";
const newsRookSrc = "https://assets.happybishops.com/hb-assets/rook.webp";
const newsCard1Src = "https://assets.happybishops.com/hb-assets/1.webp";
const newsCard2Src = "https://assets.happybishops.com/hb-assets/2.webp";
const newsCard3Src = "https://assets.happybishops.com/hb-assets/3.webp";
const newsArrowSrc = "/go_to_button_white.svg";

const gallery = [galleryImg1, galleryImg2, galleryImg3, galleryImg4, galleryImg5, galleryImg6];

const staircase = [
  { src: galleryImg2, place: "left-[52.44%] top-0 h-[46.52%] w-[23.50%]" },
  { src: galleryImg3, place: "left-[76.61%] top-0 h-[39.17%] w-[23.39%]" },
  { src: galleryImg1, place: "left-[28.38%] top-[20.28%] h-[39.17%] w-[23.39%]" },
  { src: galleryImg6, place: "left-[76.50%] top-[40.36%] h-[39.56%] w-[23.50%]" },
  { src: galleryImg4, place: "left-0 top-[60.83%] h-[39.17%] w-[51.66%]" },
  { src: galleryImg5, place: "left-[52.44%] top-[47.91%] h-[52.09%] w-[23.28%]" },
];

/** Wednesday is the only day with an event, so it gets the room to be read. */
const weekColumns = "grid grid-cols-[1fr_1fr_2.7fr_1fr_1fr_1fr_1fr] min-[1000px]:grid-cols-[1fr_1fr_2.3fr_1fr_1fr_1fr_1fr]";

const localizedText: Record<
  Language,
  {
    heroImageAlt: string;
    heroSubtitle: string;
    heroDescription: string;
    communityTitle: string;
    communityDescription: string;
    joinNowLabel: string;
    sectionCaption: string;
    scheduleSectionAriaLabel: string;
    scheduleDayAriaPrefix: string;
    weekdayLabels: string[];
    newsSectionAriaLabel: string;
    newsTitle: string;
    newsCards: {
      title: string;
      summary: string;
      slug: string;
    }[];
  }
> = {
  VIE: {
    heroImageAlt: "Bàn cờ và quân cờ Happy Bishops",
    heroSubtitle: "Không chỉ đơn thuần là một câu lạc bộ",
    heroDescription:
      "Happy Bishops là cộng đồng cờ vua dành cho những ai yêu thích cảm giác vui vẻ, kết nối và trải nghiệm cờ vua một cách thân thiện. Ở đây chúng mình tôn trọng lẫn nhau, không quá đặt nặng trình độ.",
    communityTitle: "Cộng đồng lành mạnh",
    communityDescription:
      "Chúng mình đặc biệt chú trọng vào việc tạo ra một môi trường học tập và giao lưu không áp lực, phù hợp cho cả học sinh, sinh viên và những người đi làm bận rộn.\n\nBạn sẽ được tham gia vào các buổi offline giao lưu hàng tuần tại những không gian thư giãn, thử sức mình qua các giải đấu phong trào hàng tháng với thể thức sáng tạo, cùng hàng loạt hoạt động ngoại khóa thú vị khác giúp gắn kết các thành viên.",
    joinNowLabel: "tham gia ngay",
    sectionCaption:
      "Tại đây, chúng mình tổ chức các buổi giao lưu hàng tuần, giải đấu hàng tháng và nhiều hoạt động thú vị khác, phù hợp với người đi làm, sinh viên, học sinh và cả những người mới bắt đầu.",
    scheduleSectionAriaLabel: "Lịch sự kiện",
    scheduleDayAriaPrefix: "Ngày",
    weekdayLabels: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
    newsSectionAriaLabel: "Tin tức",
    newsTitle: "NEWS",
    newsCards: [
      {
        title: "KHÉP LẠI GIẢI ĐẤU – FCA 2 LÊN NGÔI VÔ ĐỊCH 🏆",
        summary:
          "Tiếp nối diễn biến buổi sáng với 8 đội góp mặt tại Vòng Chung Kết, các trận đấu buổi chiều đã diễn ra với nhịp độ cao và liên tục có những chuyển biến đáng chú ý.",
        slug: "/blog/fca-2-vo-dich-happy-bishops-2025",
      },
      {
        title: "LỘ DIỆN 8 ĐỘI VÀO VÒNG CHUNG KẾT 🏆",
        summary:
          "Sau 9 vòng thi đấu buổi sáng, chúng ta đã xác định được 8 đội xuất sắc nhất góp mặt tại Vòng Chung Kết của Happy Bishops Chess Club Championship 2025 🔥",
        slug: "/blog/8-doi-vao-chung-ket-happy-bishops-2025",
      },
      {
        title: "Chặng 2: Bốc thăm chia bảng – khoảnh khắc định hình",
        summary:
          "Sau khi danh sách đăng ký chính thức khép lại, Giải cờ vua Đồng đội tranh cup Happy Bishops 2025 bước vào Chặng 2: Họp kỹ thuật & bốc thăm chia bảng.",
        slug: "/blog/boc-tham-chia-bang-happy-bishops-2025",
      },
    ],
  },
  ENG: {
    heroImageAlt: "Happy Bishops chess board and pieces",
    heroSubtitle: "More than just a chess club",
    heroDescription:
      "Happy Bishops is a chess community for people who love joy, connection, and a friendly chess experience. Here, we respect one another and do not place too much pressure on skill level.",
    communityTitle: "A healthy community",
    communityDescription:
      "We focus on building a low-pressure learning and social space for students and busy professionals alike. You can join weekly offline meetups in relaxing venues, challenge yourself in monthly grassroots tournaments with creative formats, and enjoy many extracurricular activities that help members connect.",
    joinNowLabel: "join now",
    sectionCaption:
      "Here, we host weekly meetups, monthly tournaments, and many other exciting activities for professionals, university students, school students, and complete beginners.",
    scheduleSectionAriaLabel: "Event schedule",
    scheduleDayAriaPrefix: "Day",
    weekdayLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    newsSectionAriaLabel: "News",
    newsTitle: "NEWS",
    newsCards: [
      {
        title: "FINALS RECAP – FCA 2 CROWNED CHAMPION 🏆",
        summary:
          "Following the morning rounds with 8 teams making it to the Finals, the afternoon matches took place with high intensity and dramatic shifts.",
        slug: "/blog/fca-2-vo-dich-happy-bishops-2025",
      },
      {
        title: "TOP 8 TEAMS ADVANCE TO THE FINALS 🏆",
        summary:
          "After 9 morning rounds, the top 8 teams have been officially identified for the Finals of Happy Bishops Championship 2025 🔥",
        slug: "/blog/8-doi-vao-chung-ket-happy-bishops-2025",
      },
      {
        title: "Stage 2: Technical Meeting & Group Draw",
        summary:
          "With the official team list finalized, the Happy Bishops Team Championship enters Stage 2: Technical Meeting & Group Draw.",
        slug: "/blog/boc-tham-chia-bang-happy-bishops-2025",
      },
    ],
  },
};

const scheduleEventTemplatesByLanguage: Record<
  Language,
  {
    wednesday: {
      time: string;
      place: string;
      address: string;
    };
  }
> = {
  VIE: {
    wednesday: {
      time: "[19h30 - 22h30]",
      place: "Urban Station Coffee",
      address: "số 7 ngõ 82 phố Phạm Ngọc Thạch",
    },
  },
  ENG: {
    wednesday: {
      time: "[7:30 PM - 10:30 PM]",
      place: "Urban Station Coffee",
      address: "No. 7, Alley 82, Pham Ngoc Thach Street",
    },
  },
};

import { useLanguage } from "@/context/language-context";

export default function HomePage() {
  const { language: activeLanguage } = useLanguage();
  const [mobileGalleryIndex, setMobileGalleryIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const text = localizedText[activeLanguage];
  const scheduleTemplates = scheduleEventTemplatesByLanguage[activeLanguage];
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonthIndex = now.getMonth();
  const scheduleMonthLabel =
    activeLanguage === "VIE"
      ? `Tháng ${currentMonthIndex + 1}/${currentYear}`
      : new Intl.DateTimeFormat("en-US", {
          month: "long",
          year: "numeric",
        }).format(now);

  const calendarCells = useMemo(() => {
    const daysInMonth = new Date(
      currentYear,
      currentMonthIndex + 1,
      0,
    ).getDate();
    const firstDay = new Date(currentYear, currentMonthIndex, 1).getDay();
    const leadingEmpty = (firstDay + 6) % 7;

    const cells: Array<{
      id: string;
      day: number | null;
      dayOfWeek: number | null;
    }> = [];

    for (let i = 0; i < leadingEmpty; i += 1) {
      cells.push({
        id: `calendar-empty-start-${i + 1}`,
        day: null,
        dayOfWeek: null,
      });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({
        id: `calendar-day-${day}`,
        day,
        dayOfWeek: new Date(currentYear, currentMonthIndex, day).getDay(),
      });
    }

    const trailingEmpty = (7 - (cells.length % 7)) % 7;
    for (let i = 0; i < trailingEmpty; i += 1) {
      cells.push({
        id: `calendar-empty-end-${i + 1}`,
        day: null,
        dayOfWeek: null,
      });
    }

    return cells;
  }, [currentYear, currentMonthIndex]);
  const wednesdayDays = useMemo(
    () =>
      calendarCells
        .filter((cell) => cell.day !== null && cell.dayOfWeek === 3)
        .map((cell) => cell.day as number),
    [calendarCells],
  );
  const newsCards = [
    { ...text.newsCards[0], imageSrc: newsCard1Src },
    { ...text.newsCards[1], imageSrc: newsCard2Src },
    { ...text.newsCards[2], imageSrc: newsCard3Src },
  ];
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setMobileGalleryIndex((prev) => (prev + 1) % gallery.length);
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, [mobileGalleryIndex]);

  return (
    <SitePage>
      {/* --w is the content width; the art is placed in fractions of it. */}
      <div className="overflow-x-clip [--w:min(100vw-2.5rem,77.5rem)]">
        <section className="wrap relative min-[1000px]:min-h-[calc(var(--w)*0.56)]">
          <div className="relative z-10 pt-6 min-[1000px]:max-w-[calc(var(--w)*0.4)] min-[1000px]:pt-10">
            <p className="font-round text-[clamp(2rem,3.4vw,3rem)] leading-none tracking-[0.8em] text-coral lowercase">
              happy
            </p>
            <h1 className="mt-2 -ml-[0.03em] text-[clamp(3.25rem,7vw,6rem)] leading-none font-bold tracking-[0.1em] whitespace-nowrap text-oxblood max-[400px]:tracking-[0.06em]">
              BISHOPS
            </h1>
            <h2 className="mt-[clamp(1.25rem,3vw,2.5rem)] text-[clamp(1.25rem,1.75vw,1.5rem)] leading-[1.25] font-medium text-balance text-oxblood">
              {text.heroSubtitle}
            </h2>
            <p className="t-lead mt-3 max-w-[58ch] text-oxblood italic min-[1000px]:max-w-[25em] min-[1000px]:max-[1199px]:max-w-[calc(var(--w)*0.33)]">
              {text.heroDescription}
            </p>
          </div>

          <div className="pointer-events-none relative z-0 mt-[calc(var(--w)*-0.05)] h-[calc(var(--w)*0.84)] min-[1000px]:absolute min-[1000px]:inset-0 min-[1000px]:mt-0 min-[1000px]:h-auto">
            <Image
              src={heroBoardSrc}
              alt={text.heroImageAlt}
              width={2502}
              height={2382}
              priority
              className="absolute top-[calc(var(--w)*-0.243)] left-[-8%] w-[126%] max-w-none! drop-shadow-[0_22px_26px_rgba(94,10,24,0.2)] min-[1000px]:top-[calc(var(--w)*-0.174-2.6rem)] min-[1000px]:left-[27%] min-[1000px]:w-[90%]"
              sizes="(max-width: 999px) 126vw, 1200px"
            />
            <Image
              src={floatingPawnSrc}
              alt=""
              width={248}
              height={263}
              className="absolute bottom-[4%] left-[29%] w-[9%] drop-shadow-[0_12px_16px_rgba(94,10,24,0.18)] max-[999px]:hidden"
            />
          </div>
        </section>

        {/* From 1000px the text sits in the empty corner of the photo staircase:
            its bottom padding equals the height of the wide photo below it. */}
        <section id="cong-dong" className="wrap relative grid scroll-mt-8 gap-8 max-[999px]:pt-4 min-[1000px]:mt-2">
          <div className="min-[1000px]:col-start-1 min-[1000px]:row-start-1 min-[1000px]:max-w-[calc(var(--w)*0.46)] min-[1000px]:pb-[calc(var(--w)*0.15+2.5rem)]">
            <h2 className="t-h2 font-medium! text-oxblood">{text.communityTitle}</h2>
            <p className="mt-5 max-w-[66ch] font-read text-[1.125rem] leading-[1.6] whitespace-pre-line text-oxblood italic">
              {text.communityDescription}
            </p>
            <a
              href={links.zalo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn focus-ring mt-7 min-h-[56px]! px-12! text-[1.375rem]!"
            >
              {text.joinNowLabel}
            </a>
          </div>

          <div className="relative w-[68%] self-end justify-self-end max-[999px]:hidden min-[1000px]:col-start-1 min-[1000px]:row-start-1">
            <div className="relative aspect-[902/503]">
              {staircase.map(({ src, place }) => (
                <div key={src} className={`absolute overflow-hidden rounded-[10px] ${place}`}>
                  <Image src={src} alt="" fill className="object-cover" sizes="(min-width: 1800px) 520px, 440px" />
                </div>
              ))}
              <Link
                href="/su-kien"
                aria-label={activeLanguage === "VIE" ? "Xem các sự kiện" : "See the events"}
                className="focus-ring absolute right-[4.2%] bottom-[3%] block w-[10.5%] rounded-lg transition-transform duration-200 ease-out hover:translate-x-1.5"
              >
                <Image src={viewMoreIconSrc} alt="" width={152} height={56} className="w-full" />
              </Link>
            </div>
          </div>
          <Image
            src={floatingBishopSrc}
            alt=""
            width={574}
            height={578}
            className="pointer-events-none absolute bottom-[-1.5rem] left-[4%] w-[17%] drop-shadow-[0_16px_22px_rgba(94,10,24,0.22)] max-[999px]:hidden"
          />

          <div
            className="relative overflow-hidden rounded-2xl min-[1000px]:hidden"
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              if (touchStartX.current === null) return;
              const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              const count = gallery.length;
              if (delta <= -40) setMobileGalleryIndex((prev) => (prev + 1) % count);
              else if (delta >= 40) setMobileGalleryIndex((prev) => (prev - 1 + count) % count);
              touchStartX.current = null;
            }}
          >
            <div className="relative aspect-[4/3] min-[700px]:aspect-[2/1]">
              {gallery.map((src, index) => (
                <Image
                  key={src}
                  src={src}
                  alt=""
                  fill
                  className={`object-cover transition-opacity duration-500 ${
                    mobileGalleryIndex === index ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                  sizes="(max-width: 999px) 100vw, 0px"
                />
              ))}
            </div>
            <div className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-[#1f1f1f]/40 px-2.5 py-1.5">
              {gallery.map((src, index) => (
                <span
                  key={src}
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    mobileGalleryIndex === index ? "w-5 bg-white" : "w-1.5 bg-white/60"
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>
        </section>

        <section className="wrap pt-[clamp(2.5rem,4vw,3.5rem)]" aria-label={text.scheduleSectionAriaLabel}>
          <div className="border-t border-wine/45 pt-5">
            <p className="t-lead ml-auto max-w-[62ch] text-balance text-wine italic min-[700px]:text-right">
              {text.sectionCaption}
            </p>
          </div>

          <div className="mt-8 rounded-2xl bg-coral/5 max-[699px]:hidden">
            <h2 className="t-h3 px-5 pt-5 text-ruby">{scheduleMonthLabel}</h2>
            <div className={`mt-5 pb-3 text-center text-[1.375rem] leading-none font-bold text-ruby ${weekColumns}`}>
              {text.weekdayLabels.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div className={`overflow-hidden rounded-2xl border border-oxblood/50 bg-coral/15 ${weekColumns}`}>
              {calendarCells.map((cell, index) => {
                const event = cell.dayOfWeek === 3 ? scheduleTemplates.wednesday : undefined;
                return (
                  <div
                    key={cell.id}
                    className={`min-h-[5.75rem] border-oxblood/50 p-2.5 ${index < 7 ? "" : "border-t"} ${
                      index % 7 === 6 ? "" : "border-r"
                    } ${event ? "z-10 -m-px rounded-xl border-3! border-ruby! bg-cream/75" : ""}`}
                    aria-label={cell.day ? `${text.scheduleDayAriaPrefix} ${cell.day}` : undefined}
                  >
                    {event ? (
                      <div className="flex gap-3.5 text-oxblood min-[1000px]:gap-5">
                        <p className="min-w-[1.3em] text-[1.75rem] leading-none font-bold text-ruby tabular-nums">
                          {cell.day}
                        </p>
                        <div className="font-read">
                          <p className="flex items-center gap-2 text-[1.0625rem] leading-tight font-bold">
                            <Image src={scheduleCalendarIconSrc} alt="" width={16} height={14} className="w-4 shrink-0" />
                            {event.time}
                          </p>
                          <p className="mt-1.5 flex items-start gap-2 text-[1rem] leading-tight font-semibold italic">
                            <Image src={schedulePinIconSrc} alt="" width={16} height={14} className="mt-0.5 w-4 shrink-0" />
                            <span>
                              {event.place}
                              <span className="mt-0.5 block text-[0.875rem] leading-snug font-normal text-wine">
                                {event.address}
                              </span>
                            </span>
                          </p>
                        </div>
                      </div>
                    ) : (
                      cell.day && <p className="text-[1rem] leading-none font-bold text-ruby">{cell.day}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-oxblood/30 bg-coral/5 p-4 min-[700px]:hidden">
            <h2 className="t-h3 text-ruby">{scheduleMonthLabel}</h2>
            <div className="mt-4 grid grid-cols-7 text-center text-[0.9375rem] leading-none font-bold text-ruby">
              {text.weekdayLabels.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div className="mt-2.5 grid grid-cols-7 gap-1">
              {calendarCells.map((cell) => (
                <div
                  key={cell.id}
                  className={`flex h-11 items-center justify-center rounded-lg border text-[1rem] font-bold ${
                    cell.day === null
                      ? "border-transparent"
                      : cell.dayOfWeek === 3
                        ? "border-ruby bg-ruby text-cream"
                        : "border-oxblood/25 bg-cream text-oxblood"
                  }`}
                  aria-label={cell.day ? `${text.scheduleDayAriaPrefix} ${cell.day}` : undefined}
                >
                  {cell.day}
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl border border-oxblood/25 bg-cream p-4 font-read text-[1.0625rem] leading-snug text-wine">
              <p className="font-display font-bold text-ruby">
                {activeLanguage === "VIE" ? "Thứ Tư" : "Wednesday"}: {wednesdayDays.join(", ")}
              </p>
              <p className="mt-1.5 font-bold">{scheduleTemplates.wednesday.time}</p>
              <p className="mt-1.5 italic">
                {scheduleTemplates.wednesday.place}
                <br />
                {scheduleTemplates.wednesday.address}
              </p>
            </div>
          </div>
        </section>

        <section className="pt-[clamp(3.5rem,6vw,5rem)]" aria-label={text.newsSectionAriaLabel}>
          <div className="wrap relative">
            <h2 className="border-t border-wine/55 pt-5 pb-6 text-[clamp(2.75rem,6.6vw,5.5rem)] leading-none font-bold tracking-[0.1em] text-oxblood">
              {text.newsTitle}
            </h2>
            <Image
              src={newsRookSrc}
              alt=""
              width={223}
              height={327}
              className="pointer-events-none absolute right-0 bottom-[-3.5rem] z-10 w-[clamp(5.5rem,13vw,10.5rem)] drop-shadow-[0_14px_20px_rgba(94,10,24,0.2)]"
            />
          </div>

          <div className="band bg-rose">
            <div className="wrap grid gap-x-8 gap-y-12 min-[700px]:grid-cols-3 min-[700px]:gap-x-6 min-[1100px]:gap-x-10">
              {newsCards.map((card) => (
                <Link key={card.slug} href={card.slug} className="focus-ring group rounded-3xl">
                  <article>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl min-[700px]:aspect-square">
                      <Image
                        src={card.imageSrc}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 699px) 100vw, 480px"
                      />
                    </div>
                    <h3 className="mt-4 text-[1.25rem] leading-snug font-bold text-balance text-wine decoration-2 underline-offset-4 group-hover:underline min-[1100px]:text-[1.375rem]">
                      {card.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[1rem] leading-relaxed text-wine">{card.summary}</p>
                  </article>
                </Link>
              ))}
            </div>
            <div className="wrap mt-4 -mb-6 flex justify-end min-[1100px]:-mb-10">
              <Link
                href="/blog"
                aria-label={activeLanguage === "VIE" ? "Xem tất cả tin tức" : "See all news"}
                className="focus-ring block w-[5.5rem] rounded-lg py-3 transition-transform duration-200 ease-out hover:translate-x-1.5"
              >
                <Image src={newsArrowSrc} alt="" width={58} height={84} className="w-full" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </SitePage>
  );
}
