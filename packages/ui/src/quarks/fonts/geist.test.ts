import { describe, expect, it, vi } from "vitest";

type LocalFontOptions = {
  src: string | Array<{ path: string }>;
  weight?: string;
  style?: string;
  display?: string;
  preload?: boolean;
  variable?: string;
  fallback?: string[];
};

/**
 * `next/font/local` подменяется моком: вне компилятора Next.js модуль пуст.
 * Возвращаем переданные опции внутри результата — экспорты мока проходят через
 * границу модулей прокси-копией, поэтому `mock.calls` недоступны.
 */
vi.mock("next/font/local", () => ({
  __esModule: true,
  default: (options: LocalFontOptions) => ({
    className: `class-${options.variable}`,
    variable: `var(${options.variable})`,
    style: { fontFamily: `family-${options.variable}` },
    __options: options,
  }),
}));

import { geist, geistMono } from "./geist";

const optionsOf = (font: unknown) =>
  (font as { __options: LocalFontOptions }).__options;

describe("шрифтовой quark", () => {
  it("объявляет Geist и Geist Mono через localFont", () => {
    expect(geist.variable).toBe("var(--font-geist-sans)");
    expect(geistMono.variable).toBe("var(--font-geist-mono)");
  });

  it("ссылается на вариативные файлы шрифтов из assets", () => {
    expect(optionsOf(geist).src).toBe(
      "../../assets/fonts/geist/Geist-Variable.woff2",
    );
    expect(optionsOf(geistMono).src).toBe(
      "../../assets/fonts/geist/GeistMono-Variable.woff2",
    );
  });

  it("покрывает весь диапазон весов вариативного шрифта", () => {
    expect(optionsOf(geist).weight).toBe("100 900");
    expect(optionsOf(geistMono).weight).toBe("100 900");
    expect(optionsOf(geist).style).toBe("normal");
  });

  it("включает preload и display swap", () => {
    for (const font of [geist, geistMono]) {
      expect(optionsOf(font).preload).toBe(true);
      expect(optionsOf(font).display).toBe("swap");
    }
  });

  it("сохраняет системный стек как fallback", () => {
    expect(optionsOf(geist).fallback?.[0]).toBe("ui-sans-serif");
    expect(optionsOf(geistMono).fallback?.[0]).toBe("ui-monospace");
  });
});
