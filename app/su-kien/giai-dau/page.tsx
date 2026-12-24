import type { Metadata } from "next";
import { TournamentsView } from "./view";

export const metadata: Metadata = {
  title: "Giải đấu",
  description: "Các giải đấu cờ vua phong trào do Happy Bishops tổ chức tại Hà Nội.",
};

export default function Page() {
  return <TournamentsView />;
}
