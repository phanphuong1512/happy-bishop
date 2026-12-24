import type { Metadata } from "next";
import { loadEvents, todayInHanoi } from "@/lib/events";
import { TournamentsView } from "./view";

export const metadata: Metadata = {
  title: "Giải đấu",
  description: "Các giải đấu cờ vua phong trào do Happy Bishops tổ chức tại Hà Nội.",
};

/** Events are edited in /admin/su-kien, so every request reads the current ones. */
export const dynamic = "force-dynamic";

export default async function Page() {
  const events = await loadEvents();
  return <TournamentsView events={events?.filter(({ type }) => type === "tournament") ?? null} today={todayInHanoi()} />;
}
