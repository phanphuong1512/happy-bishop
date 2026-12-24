import Image from "next/image";
import type { ReactNode } from "react";
import { SiteFooter } from "./footer";
import { SiteHeader } from "./header";
import { assets } from "./shared";

export function SitePage({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="mx-auto mt-[0.6rem] w-[calc(100%-1.2rem)] max-w-[1320px] max-[680px]:mt-[0.4rem] max-[680px]:w-[calc(100%-0.8rem)]">
        <SiteHeader />
      </div>
      <main className="min-h-[60vh] font-display text-wine">{children}</main>
      <SiteFooter />
    </>
  );
}

export type Piece = "bishop" | "rook" | "pawn";

const pieceClass: Record<Piece, string> = {
  bishop: "h-[390px]! max-[899px]:h-[215px]!",
  rook: "h-[330px]! max-[899px]:h-[185px]!",
  pawn: "h-[290px]! max-[899px]:h-[165px]!",
};

export function PageHero({
  title,
  lead,
  piece,
  children,
}: {
  title: string;
  lead: ReactNode;
  piece: Piece;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-x-clip">
      <div className="wrap grid min-[900px]:min-h-[540px] min-[900px]:grid-cols-[1.25fr_1fr]">
        <div className="relative z-10 self-center pt-8 pb-10 min-[900px]:py-16">
          <h1 className="text-[clamp(2.75rem,7.6vw,6rem)] leading-[1.12] font-bold tracking-[0.06em] text-balance text-oxblood uppercase">
            {title}
          </h1>
          <p className="mt-5 max-w-[52ch] font-read text-[clamp(1.0625rem,1.6vw,1.3125rem)] leading-[1.55] italic">
            {lead}
          </p>
          {children && <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>}
        </div>

        <div
          className="pointer-events-none relative h-[300px] min-[900px]:h-auto min-[900px]:max-[1199px]:origin-bottom min-[900px]:max-[1199px]:scale-[0.7]"
          aria-hidden="true"
        >
          <div className="absolute inset-x-0 bottom-[232px] max-[899px]:bottom-[124px] max-[899px]:scale-[0.56] max-[899px]:[transform-origin:50%_100%]">
            <div className="hero-floor checker" />
          </div>
          {/* The piece art is tilted mid-air, so it hovers and casts its shadow on the board. */}
          <div className="absolute bottom-[196px] left-1/2 h-[46px] w-[170px] -translate-x-1/2 rounded-[50%] bg-wine/45 blur-[14px] max-[899px]:bottom-[106px] max-[899px]:h-[26px] max-[899px]:w-[96px] max-[899px]:blur-[9px]" />
          <div className="absolute bottom-[222px] left-1/2 -translate-x-1/2 max-[899px]:bottom-[116px]">
            <Image
              src={assets[piece]}
              alt=""
              width={300}
              height={400}
              priority
              className={`piece-${piece} w-auto max-w-none! drop-shadow-[0_10px_10px_rgba(94,10,24,0.18)] ${pieceClass[piece]}`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
