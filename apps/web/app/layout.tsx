import type { Metadata } from "next";
import { geist, geistMono } from "@repo/ui/quarks/fonts";
import { WebVitals } from "@/src/features/web-vitals";
import "@/src/styles/globals.css";

export const metadata: Metadata = {
  title: "Pixel & Code",
  description: "Персональное портфолио Ивана Гаврилова — Front-End Developer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        <WebVitals />
        {children}
      </body>
    </html>
  );
}
