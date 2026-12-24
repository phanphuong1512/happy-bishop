import { todayInHanoi } from "@/lib/events";
import { HomeView } from "./home-view";

/** The calendar shows the current month, so it cannot be fixed at build time. */
export const dynamic = "force-dynamic";

export default function Page() {
  return <HomeView today={todayInHanoi()} />;
}
