import type { Metadata } from "next";
import { EventsView } from "./view";

export const metadata: Metadata = {
  title: "Sự kiện",
  description: "Buổi giao lưu thứ Tư hàng tuần, giải đấu và workshop cờ vua của Happy Bishops.",
};

export default function Page() {
  return <EventsView />;
}
