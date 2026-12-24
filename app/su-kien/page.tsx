import type { Metadata } from "next";
import { loadEvents, todayInHanoi } from "@/lib/events";
import { EventsView } from "./view";

export const metadata: Metadata = {
  title: "Sự kiện",
  description: "Buổi giao lưu thứ Tư hàng tuần, giải đấu và workshop cờ vua của Happy Bishops.",
};

/** Events are edited in /admin/su-kien, so every request reads the current ones. */
export const dynamic = "force-dynamic";

export default async function Page() {
  return <EventsView events={await loadEvents()} today={todayInHanoi()} />;
}
