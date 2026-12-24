import type { Metadata } from "next";
import { BlogView } from "./view";

export const metadata: Metadata = {
  title: "Tin tức",
  description: "Tin tức và câu chuyện từ cộng đồng cờ vua Happy Bishops.",
};

export default function Page() {
  return <BlogView />;
}
