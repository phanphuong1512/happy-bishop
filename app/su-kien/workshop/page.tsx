import type { Metadata } from "next";
import { WorkshopsView } from "./view";

export const metadata: Metadata = {
  title: "Workshop",
  description: "Các buổi chia sẻ về tổ chức giải và trọng tài cờ vua của Happy Bishops.",
};

export default function Page() {
  return <WorkshopsView />;
}
