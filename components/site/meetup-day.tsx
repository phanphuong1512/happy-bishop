"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { links, useT } from "./shared";

type Meetup = { time: string; place: string; address: string };

/**
 * A Wednesday in the calendar. The time and venue are always visible; pointing
 * at it, tapping it or tabbing to it grows a card with the full details over
 * the neighbouring days, so the calendar itself never moves.
 */
export function MeetupDay({ day, label, meetup }: { day: number; label: string; meetup: Meetup }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className={`relative -m-px ${open ? "z-20" : "z-10"}`}
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${label} ${day}: ${meetup.time}, ${meetup.place}`}
        onClick={() => setOpen(true)}
        className="focus-ring flex size-full cursor-pointer flex-col items-start justify-start rounded-xl border-3 border-ruby bg-[#fff3e1] p-2 text-left text-oxblood"
      >
        <span className="text-[1rem] leading-none font-bold text-ruby">{day}</span>
        <span className="mt-2 font-read text-[1rem] leading-tight font-bold">{meetup.time}</span>
        <span className="mt-1 font-read text-[0.9375rem] leading-tight italic">{meetup.place}</span>
      </button>

      <div
        className={`absolute top-1/2 left-1/2 w-[20rem] -translate-1/2 rounded-3xl rounded-tl-[3.5rem] border-3 border-ruby bg-cream p-6 pl-7 text-oxblood shadow-[0_22px_44px_rgba(88,10,10,0.28)] transition-[scale,opacity,visibility] duration-250 ease-[cubic-bezier(0.2,0.9,0.3,1.15)] motion-reduce:transition-none ${
          open ? "visible scale-100 opacity-100" : "invisible scale-[0.55] opacity-0"
        }`}
      >
        <div className="flex items-start gap-5">
          <p className="text-[3rem] leading-none font-bold text-ruby tabular-nums">{day}</p>
          <div className="font-read">
            <p className="flex items-center gap-2.5 text-[1.1875rem] leading-tight font-bold whitespace-nowrap">
              <Image src="/calendar.svg" alt="" width={16} height={14} className="w-[1.125rem] shrink-0" />
              {meetup.time.replace(/[[\]]/g, "")}
            </p>
            <p className="mt-2.5 flex items-start gap-2.5 text-[1.0625rem] leading-snug font-semibold italic">
              <Image src="/map.svg" alt="" width={16} height={14} className="mt-1 w-[1.125rem] shrink-0" />
              <span>
                {meetup.place}
                <span className="block text-[1rem] font-normal text-wine">{meetup.address}</span>
              </span>
            </p>
          </div>
        </div>
        <a href={links.map} target="_blank" rel="noopener noreferrer" className="btn btn-small focus-ring mt-5 w-full">
          {t("Xem đường đi", "Get directions")}
        </a>
      </div>
    </div>
  );
}
