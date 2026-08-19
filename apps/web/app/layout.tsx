import type { Metadata } from "next";
import { WebVitals } from "@/src/features/web-vitals";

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
    <html lang="ru">
      <body>
        <WebVitals />
        {children}
      </body>
    </html>
  );
}
