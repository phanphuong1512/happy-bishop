"use client";

import Image from "next/image";
import { PageHero, SitePage } from "@/components/site/page";
import { assets, useT } from "@/components/site/shared";
import { TwoBishops } from "./two-bishops";

const founders = [
  {
    name: "Vũ Hiền Thanh",
    facts: {
      vi: ["Đại học Ngoại thương", "National Arbiter", "FIDE School Instructor, Batch 29"],
      en: ["Foreign Trade University", "National Arbiter", "FIDE School Instructor, Batch 29"],
    },
    bio: {
      vi: "Thanh tham gia tổ chức nhiều hoạt động giao lưu và giải đấu cờ vua tại Hà Nội, đồng thời hỗ trợ các công việc chuyên môn như trọng tài, bốc thăm thi đấu và chia sẻ kinh nghiệm về tổ chức giải. Thanh cũng thường đứng sau các hoạt động học tập và workshop của Happy Bishops.",
      en: "Thanh helps run chess meetups and tournaments across Hanoi, and supports the technical side: arbiting, pairings and sharing know-how on organising events. Thanh is also usually the one behind Happy Bishops’ study sessions and workshops.",
    },
  },
  {
    name: "Trịnh Thành Long",
    facts: {
      vi: ["Đại học Y Hà Nội", "FIDE School Instructor, Batch 29"],
      en: ["Hanoi Medical University", "FIDE School Instructor, Batch 29"],
    },
    bio: {
      vi: "Long có nhiều năm tham gia tổ chức các hoạt động giao lưu và cộng đồng cờ vua tại Hà Nội. Tại Happy Bishops, Long vừa phụ trách các hoạt động sinh hoạt và giải đấu, vừa thường xuyên hỗ trợ các bạn trong cộng đồng về chuyên môn, đồng thời cũng là người gieo tiếng cười trong những buổi chơi cờ của chúng mình.",
      en: "Long has spent years organising meetups and chess communities in Hanoi. At Happy Bishops, Long runs the weekly sessions and tournaments, helps members with their chess, and is the one who gets everybody laughing on club nights.",
    },
  },
];

export function AboutView() {
  const t = useT();
  const h2 = "text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.15] font-bold text-balance text-oxblood";
  const body = "space-y-4 font-read text-[1.125rem] leading-[1.65]";

  return (
    <SitePage>
      <PageHero
        title={t("Giới thiệu", "About us")}
        piece="bishop"
        lead={t(
          "Một cộng đồng cờ vua dành cho những người yêu thích cờ, không phân biệt trình độ hay độ tuổi.",
          "A chess community for people who love the game, whatever their level or age.",
        )}
      />

      <section className="wrap grid items-center gap-12 py-16 min-[900px]:grid-cols-[1fr_1.05fr] min-[900px]:gap-20 min-[900px]:py-24">
        <div className="grid grid-cols-[1.35fr_1fr] gap-3" aria-hidden="true">
          <div className="relative row-span-2 overflow-hidden rounded-2xl rounded-tl-[96px] bg-blush">
            <Image src={assets.photo(1)} alt="" fill className="object-cover" sizes="(max-width: 900px) 60vw, 340px" />
          </div>
          {([5, 3] as const).map((n) => (
            <div key={n} className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-blush">
              <Image src={assets.photo(n)} alt="" fill className="object-cover" sizes="(max-width: 900px) 40vw, 240px" />
            </div>
          ))}
        </div>
        <div>
          <h2 className={h2}>
            {t("Câu chuyện thành lập", "How it started")}
          </h2>
          <div className={`mt-6 ${body}`}>
            <p>
              {t(
                "Sau một khoảng thời gian ấp ủ, vào tháng 6 năm 2025, chúng mình quyết định bắt đầu một hành trình mới mang tên Happy Bishops.",
                "In June 2025, after turning the idea over for some time, we set out on a new journey called Happy Bishops.",
              )}
            </p>
            <p>
              {t(
                "Happy Bishops là một cộng đồng cờ vua dành cho những người yêu thích cờ – không phân biệt trình độ hay độ tuổi. Dù bạn là người mới làm quen với bàn cờ hay đã chơi cờ từ lâu, bạn đều có thể tham gia giao lưu và tận hưởng những ván cờ cùng mọi người.",
                "Whether you have just learned how the pieces move or have been playing for years, you can come along, meet people and enjoy a few games together.",
              )}
            </p>
            <p>
              {t(
                "Chúng mình đã có nhiều năm tham gia và xây dựng các hoạt động giao lưu cờ vua tại Hà Nội. Từ những trải nghiệm đó, Happy Bishops ra đời với mong muốn tạo nên một không gian chơi cờ vui vẻ, thân thiện và cởi mở, nơi mọi người có thể gặp gỡ, học hỏi và kết nối với nhau thông qua những ván cờ.",
                "We had already spent years joining and building chess meetups in Hanoi. Happy Bishops grew out of that: a cheerful, friendly and open place to play, where people meet, learn and connect over the board.",
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="on-dark rounded-tl-[72px] bg-oxblood py-16 text-cream min-[900px]:rounded-tl-[160px] min-[900px]:py-28">
        <div className="wrap">
          <TwoBishops />
        </div>
      </section>

      <section className="wrap grid gap-14 py-16 min-[900px]:grid-cols-2 min-[900px]:gap-20 min-[900px]:py-28">
        <div>
          <h2 className={h2}>{t("Sứ mệnh", "Our mission")}</h2>
          <div className={`mt-6 ${body}`}>
            <p>
              {t(
                "Happy Bishops được xây dựng với mong muốn tạo ra một môi trường cờ vua thân thiện và cởi mở, nơi mọi người có thể gặp gỡ, giao lưu và chia sẻ niềm yêu thích với cờ vua.",
                "We want to make a friendly, open place for chess, where people can meet, play and share what they enjoy about the game.",
              )}
            </p>
            <p>
              {t(
                "Chúng mình mong rằng bất kỳ ai, dù mới bắt đầu hay đã chơi cờ lâu năm, đều có thể tìm thấy ở đây một không gian thoải mái để chơi cờ, học hỏi và kết nối với những người bạn cùng sở thích.",
                "We hope anyone, beginner or veteran, can find a comfortable space here to play, learn and make friends who share the hobby.",
              )}
            </p>
            <p>
              {t(
                "Thông qua các buổi giao lưu, những giải đấu định kỳ và các hoạt động cộng đồng khác, Happy Bishops hy vọng có thể lan tỏa niềm vui của cờ vua đến nhiều người hơn.",
                "Through meetups, regular tournaments and other community activities, we hope to bring the joy of chess to more people.",
              )}
            </p>
          </div>
        </div>
        <div>
          <h2 className={h2}>{t("Tầm nhìn", "Our vision")}</h2>
          <div className={`mt-6 ${body}`}>
            <p>
              {t(
                "Trong những năm tới, Happy Bishops mong muốn phát triển thành một cộng đồng cờ vua năng động và bền vững tại Hà Nội.",
                "Over the coming years we want to grow into a lively, lasting chess community in Hanoi.",
              )}
            </p>
            <p>
              {t(
                "Bên cạnh các buổi giao lưu thường xuyên, chúng mình hướng tới việc tổ chức nhiều giải đấu chất lượng hơn, cũng như từng bước xây dựng thêm những hoạt động chia sẻ chuyên môn và các workshop về cờ vua để mọi người có cơ hội học hỏi và phát triển kỹ năng.",
                "Alongside regular meetups, we aim to run more and better tournaments, and to add talks and workshops where people can learn and improve.",
              )}
            </p>
            <p>
              {t(
                "Trong tương lai, chúng mình hy vọng Happy Bishops có thể từng bước trở thành một nền tảng kết nối nhiều hoạt động liên quan đến cờ vua, từ giao lưu cộng đồng đến các chương trình học tập và chia sẻ chuyên môn.",
                "In time, we hope Happy Bishops can link up many kinds of chess activity, from social play to study programmes and knowledge sharing.",
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="wrap pb-20 min-[900px]:pb-32">
        <h2 className={h2}>{t("Đội ngũ sáng lập", "The founders")}</h2>
        {/* A 2×2 board: each founder is one bishop, on opposite colours. */}
        <div className="mt-10 grid overflow-hidden rounded-3xl rounded-tl-[72px] min-[900px]:grid-cols-2 min-[900px]:rounded-tl-[120px]">
          {founders.map((founder, index) => (
            <div key={founder.name} className="contents">
              <div
                className={`relative flex h-[240px] items-end justify-center min-[900px]:h-auto min-[900px]:min-h-[430px] ${
                  index === 0 ? "bg-rose" : "bg-oxblood min-[900px]:order-last"
                }`}
                aria-hidden="true"
              >
                <Image
                  src={assets.bishop}
                  alt=""
                  width={300}
                  height={400}
                  className={`mb-6 h-[190px]! w-auto drop-shadow-[0_22px_16px_rgba(60,5,10,0.35)] min-[900px]:mb-12 min-[900px]:h-[340px]! ${index === 1 ? "-scale-x-100" : ""}`}
                />
              </div>
              <div className="bg-blush px-6 py-10 min-[900px]:p-14">
                <h3 className="text-[clamp(1.75rem,3vw,2.375rem)] leading-tight font-bold text-oxblood">
                  {founder.name}
                </h3>
                <p className="mt-2 font-medium">{t("Đồng sáng lập", "Co-founder")}</p>
                <p className="mt-6 max-w-[56ch] font-read text-[1.125rem] leading-[1.65]">
                  {t(founder.bio.vi, founder.bio.en)}
                </p>
                <ul className="mt-6 space-y-1.5 font-medium text-oxblood">
                  {t(founder.facts.vi, founder.facts.en).map((fact) => (
                    <li key={fact} className="flex items-start gap-3">
                      <span className="mt-[0.45em] size-2.5 shrink-0 rotate-45 bg-ruby" aria-hidden="true" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
    </SitePage>
  );
}
