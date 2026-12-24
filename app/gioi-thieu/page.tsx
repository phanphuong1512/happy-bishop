import type { Metadata } from "next";
import { AboutView } from "./view";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Câu chuyện, sứ mệnh và đội ngũ sáng lập cộng đồng cờ vua Happy Bishops tại Hà Nội.",
};

export default function Page() {
  return <AboutView />;
}
