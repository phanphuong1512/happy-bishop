import type { Metadata } from "next";
import { loadEvents, todayInHanoi } from "@/lib/events";
import { WorkshopsView } from "./view";

export const metadata: Metadata = {
  title: "Workshop",
  description: "Các buổi chia sẻ về tổ chức giải và trọng tài cờ vua của Happy Bishops.",
};

/** Events are edited in /admin/su-kien, so every request reads the current ones. */
export const dynamic = "force-dynamic";

export default async function Page() {
  const events = await loadEvents();
  return <WorkshopsView events={events?.filter(({ type }) => type === "workshop") ?? null} today={todayInHanoi()} />;
}
