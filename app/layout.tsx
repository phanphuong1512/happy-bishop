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

export const metadata: Metadata = {
  title: { default: "Happy Bishops", template: "%s | Happy Bishops" },
  description: "Happy Bishops chess community website",
  icons: {
    icon: "/favicon.ico",
  },
};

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
