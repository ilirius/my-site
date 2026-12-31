import localFont from "next/font/local";

/**
 * Основной (sans) шрифтовой quark дизайн-системы «Kinetic Portfolio System».
 *
 * Файл: `packages/ui/src/assets/fonts/inter/Inter-Variable.woff2` — вариативный
 * Inter 4.1 (оси веса 100–900 и оптического размера 14–32, латиница + кириллица +
 * греческий). Лицензия: SIL OFL 1.1 (`OFL.txt` рядом с файлом).
 *
 * CSS-переменная названа `--font-inter`, а не `--font-sans`: токены `@theme` из
 * `@repo/config-tailwind` объявлены в `:root`, и класс с тем же именем
 * конкурировал бы с ними по специфичности. Связка выполняется в
 * `packages/config-tailwind/tailwind.css`:
 * `--font-sans: var(--font-inter), "Inter", ui-sans-serif, …`.
 *
 * Применение (в корневом layout приложения):
 * `<html className={`${inter.variable} ${geistMono.variable}`}>`.
 */
export const inter = localFont({
  src: "../../assets/fonts/inter/Inter-Variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  variable: "--font-inter",
  fallback: [
    "ui-sans-serif",
    "system-ui",
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "Roboto",
    "Helvetica Neue",
    "Arial",
    "sans-serif",
  ],
});
