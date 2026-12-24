import type { Metadata } from "next";
import { ContactView } from "./view";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: "Tham gia nhóm Zalo, ghé buổi giao lưu thứ Tư hoặc liên hệ đội ngũ Happy Bishops.",
};

export default function Page() {
  return <ContactView />;
}
