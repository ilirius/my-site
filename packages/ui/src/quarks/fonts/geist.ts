import localFont from "next/font/local";

/**
 * Моноширинный шрифтовой quark дизайн-системы «Kinetic Portfolio System».
 *
 * Файл: `packages/ui/src/assets/fonts/geist/GeistMono-Variable.woff2` —
 * вариативный Geist Mono (версия 1.10.0, диапазон весов 100–900, кириллица +
 * латиница). Лицензия: SIL OFL 1.1 (`OFL.txt` рядом с файлом).
 *
 * Sans-роль переведена на Inter (`./inter.ts`); Geist Mono остаётся
 * единственным шрифтом из семейства Geist в дизайн-системе.
 *
 * CSS-переменная названа `--font-geist-mono`, а не `--font-mono`: токены
 * `@theme` из `@repo/config-tailwind` объявлены в `:root`, и класс с тем же
 * именем конкурировал бы с ними по специфичности. Связка выполняется в
 * `packages/config-tailwind/tailwind.css`:
 * `--font-mono: var(--font-geist-mono), "Geist Mono", ui-monospace, …`.
 *
 * Применение (в корневом layout приложения):
 * `<html className={`${inter.variable} ${geistMono.variable}`}>`.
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
