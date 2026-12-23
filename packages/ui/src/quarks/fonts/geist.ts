import localFont from "next/font/local";

/**
 * Шрифтовой quark дизайн-системы «Lumina Static».
 *
 * Файлы: `packages/ui/src/assets/fonts/geist/` — вариативные Geist и Geist Mono
 * (версия 1.10.0, диапазон весов 100–900, кириллица + латиница).
 * Лицензия: SIL OFL 1.1 (`OFL.txt` рядом с файлами).
 *
 * CSS-переменные названы `--font-geist-sans` / `--font-geist-mono`, а не
 * `--font-sans` / `--font-mono`: токены `@theme` из `@repo/config-tailwind`
 * объявлены в `:root`, и класс с тем же именем конкурировал бы с ними
 * по специфичности. Связка выполняется в `packages/config-tailwind/tailwind.css`.
 *
 * Применение (в корневом layout приложения):
 * `<html className={`${geist.variable} ${geistMono.variable}`}>`.
 */
export const geist = localFont({
  src: "../../assets/fonts/geist/Geist-Variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  variable: "--font-geist-sans",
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

/**
 * Моноширинный quark дизайн-системы: Geist Mono, вариативный, веса 100–900.
 */
export const geistMono = localFont({
  src: "../../assets/fonts/geist/GeistMono-Variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  variable: "--font-geist-mono",
  fallback: [
    "ui-monospace",
    "SFMono-Regular",
    "Menlo",
    "Monaco",
    "Consolas",
    "monospace",
  ],
});
