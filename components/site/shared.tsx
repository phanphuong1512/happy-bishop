"use client";

import { useSyncExternalStore } from "react";
import { useLanguage } from "@/context/language-context";

const cdn = "https://assets.happybishops.com";

export const assets = {
  logo: `${cdn}/hb-assets/logo.webp`,
  bishop: `${cdn}/hb-assets/bishop.webp`,
  pawn: `${cdn}/hb-assets/pawn.webp`,
  rook: `${cdn}/hb-assets/rook.webp`,
  photo: (n: 1 | 2 | 3 | 4 | 5 | 6) => `${cdn}/hb-assets/${n}.webp`,
};

export const links = {
  learn: "https://chesscompass.app/",
  zalo: "https://zalo.me/g/jvjnze574",
  facebook: "https://www.facebook.com/happy.bishops.community",
  map: "https://www.google.com/maps/search/?api=1&query=Urban+Station+Coffee+7+ng%C3%B5+82+Ph%E1%BA%A1m+Ng%E1%BB%8Dc+Th%E1%BA%A1ch+H%C3%A0+N%E1%BB%99i",
};

/** Returns a picker: t("Tiếng Việt", "English"). */
export function useT() {
  const { language } = useLanguage();
  return <T,>(vi: T, en: T): T => (language === "VIE" ? vi : en);
}

const noSubscription = () => () => {};

/**
 * Next Wednesday meetup as "YYYY-MM-DD" in Hanoi time (UTC+7).
 * Moves on to the following week once tonight's session ends at 22:30.
 */
function nextMeetup(): string {
  const hanoi = new Date(Date.now() + 7 * 3600_000);
  const minutes = hanoi.getUTCHours() * 60 + hanoi.getUTCMinutes();
  let wait = (3 - hanoi.getUTCDay() + 7) % 7;
  if (wait === 0 && minutes >= 22 * 60 + 30) wait = 7;
  hanoi.setUTCDate(hanoi.getUTCDate() + wait);
  return hanoi.toISOString().slice(0, 10);
}

/** null while server-rendering, so the build date never leaks into the page. */
export function useNextMeetup() {
  return useSyncExternalStore<string | null>(noSubscription, nextMeetup, () => null);
}
