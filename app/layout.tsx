import type { Metadata, Viewport } from "next";
import { Comfortaa, Lexend, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import "./loader.css";

const lexend = Lexend({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "500", "700"],
  variable: "--font-lexend",
});

const comfortaa = Comfortaa({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400"],
  variable: "--font-comfortaa",
});

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-source-serif-4",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const description =
  "Cộng đồng cờ vua thân thiện tại Hà Nội: giao lưu mỗi tối thứ Tư, giải đấu và workshop cho mọi trình độ.";

export const metadata: Metadata = {
  title: { default: "Happy Bishops", template: "%s | Happy Bishops" },
  description,
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: "Happy Bishops",
    locale: "vi_VN",
    url: "./",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Happy Bishops" }],
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: "/favicon.ico",
  },
};

import { siteUrl } from "@/lib/site";
import { PageLoader } from "@/components/site/page-loader";
import { LanguageProvider } from "@/context/language-context";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${lexend.variable} ${comfortaa.variable} ${sourceSerif4.variable} h-full antialiased`}
    >
      
      <body className="min-h-full">
        <LanguageProvider>
          {children}
          <PageLoader />
        </LanguageProvider>
      </body>
    </html>
  );
}
