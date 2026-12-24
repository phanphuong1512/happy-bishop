"use client";

import { useState } from "react";
import { FacebookIcon, ZaloIcon } from "@/components/icons";
import { PageHero, SitePage } from "@/components/site/page";
import { links, useNextMeetup, useT } from "@/components/site/shared";
import { EventDate } from "../su-kien/parts";

const founders = [
  {
    name: "Vũ Hiền Thanh",
    email: "hienthanh.hb@gmail.com",
    about: { vi: "Trọng tài, workshop và chuyên môn", en: "Arbiting, workshops and training" },
  },
  {
    name: "Trịnh Thành Long",
    email: "thanhlong.hb@gmail.com",
    about: { vi: "Sinh hoạt hàng tuần và giải đấu", en: "Weekly meetups and tournaments" },
  },
];

function EmailRow({ email }: { email: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: the address itself stays selectable and clickable.
    }
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
      <a href={`mailto:${email}`} className="prose-link text-[clamp(1.0625rem,2vw,1.375rem)] break-all">
        {email}
      </a>
      <button type="button" onClick={copy} className="btn btn-quiet btn-small focus-ring">
        <span aria-live="polite">
          {copied ? t("Đã sao chép", "Copied") : t("Sao chép", "Copy")}
        </span>
      </button>
    </div>
  );
}

export function ContactView() {
  const t = useT();
  const meetup = useNextMeetup();

  return (
    <SitePage>
      <PageHero
        title={t("Liên hệ", "Contact")}
        piece="bishop"
        lead={t(
          "Muốn chơi thử, đăng ký giải hay hợp tác tổ chức? Nhắn vào nhóm Zalo, fanpage hoặc gửi email cho chúng mình.",
          "Want to try a game, enter a tournament or run something together? Message the Zalo group or our Facebook page, or send us an email.",
        )}
      >
        <a href={links.zalo} target="_blank" rel="noopener noreferrer" className="btn focus-ring">
          <ZaloIcon className="h-7! w-7" />
          {t("Tham gia nhóm Zalo", "Join the Zalo group")}
        </a>
        <a href={links.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-quiet focus-ring">
          <FacebookIcon className="h-7! w-7" />
          {t("Mở fanpage", "Open Facebook page")}
        </a>
      </PageHero>

      <section className="on-dark rounded-tl-[72px] bg-oxblood text-cream min-[900px]:rounded-tl-[160px]">
        <div className="wrap grid gap-12 py-16 min-[900px]:grid-cols-[1.1fr_1fr] min-[900px]:gap-20 min-[900px]:py-28">
          <div>
            <h2 className="text-[clamp(2.25rem,5vw,4rem)] leading-[1.12] font-bold text-balance">
              {t("Ghé chơi vào thứ Tư", "Drop in on a Wednesday")}
            </h2>
            <p className="mt-6 max-w-[48ch] font-read text-[1.1875rem] leading-[1.65]">
              {t(
                "Chúng mình gặp nhau hàng tuần. Người mới bắt đầu, học sinh, sinh viên hay người đi làm đều được chào đón.",
                "We meet every week. Beginners, students and working people are all welcome.",
              )}
            </p>
          </div>
          <div className="min-[900px]:pt-3">
            <dl className="space-y-7">
              <div className="min-h-[92px]">
                <dt>{t("Buổi tới", "Next session")}</dt>
                <dd className="mt-2">
                  {meetup ? (
                    <EventDate date={meetup} className="text-[3.25rem]" />
                  ) : (
                    <span className="text-[2.25rem] font-bold">{t("Thứ Tư", "Wednesday")}</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>{t("Thời gian", "Time")}</dt>
                <dd className="mt-1 text-[1.375rem] font-bold">{t("19h30 – 22h30", "7:30 – 10:30 PM")}</dd>
              </div>
              <div>
                <dt>{t("Địa điểm", "Venue")}</dt>
                <dd className="mt-1 text-[1.375rem] leading-snug font-bold">
                  Urban Station Coffee
                  <span className="block text-[1.0625rem] font-normal">
                    {t("số 7 ngõ 82 phố Phạm Ngọc Thạch, Hà Nội", "No. 7, Alley 82, Pham Ngoc Thach Street, Hanoi")}
                  </span>
                </dd>
              </div>
            </dl>
            <a
              href={links.map}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring mt-9 inline-flex min-h-[52px] items-center rounded-full bg-cream px-7 text-[1.0625rem] font-bold text-oxblood hover:bg-[#ffd9cf]"
            >
              {t("Xem đường đi", "Get directions")}
            </a>
          </div>
        </div>
      </section>

      <section className="wrap py-16 min-[900px]:py-28">
        <h2 className="text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.15] font-bold text-oxblood">
          {t("Viết cho đội ngũ sáng lập", "Write to the founders")}
        </h2>
        <div className="mt-12 grid gap-12 min-[900px]:grid-cols-2 min-[900px]:gap-20">
          {founders.map((founder) => (
            <div key={founder.email} className="border-t-2 border-oxblood pt-7">
              <h3 className="text-[1.75rem] leading-tight font-bold text-oxblood">{founder.name}</h3>
              <p className="mt-2 text-[1.0625rem]">{t(founder.about.vi, founder.about.en)}</p>
              <EmailRow email={founder.email} />
            </div>
          ))}
        </div>
      </section>
    </SitePage>
  );
}
