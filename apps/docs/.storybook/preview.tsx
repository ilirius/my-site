import type { Preview } from "@storybook/react";
import { useEffect } from "react";
import "../src/styles/globals.css";

import './preview.css'

/**
 * Storybook Preview — дизайн-система «Kinetic Portfolio System».
 *
 * Токены приходят из `packages/config-tailwind/tailwind.css`
 * (импортируется через `src/styles/globals.css`): `@theme` — тёмная
 * (каноническая) палитра, `:root` вне слоёв — светлая, `.dark` —
 * восстановление тёмных значений. Декоратор темы (dark / light / system)
 * синхронизирует класс `.dark` на `<html>` и `color-scheme`.
 */

const ThemeDecorator = (
  Story: React.FC,
  context: { globals?: { theme?: string } },
) => {
  const themeFromToolbar = context.globals?.theme ?? "dark";

  useEffect(() => {
    const el = document.documentElement;
    if (themeFromToolbar === "dark") {
      el.classList.add("dark");
      el.style.colorScheme = "dark";
    } else if (themeFromToolbar === "light") {
      el.classList.remove("dark");
      el.style.colorScheme = "light";
    } else {
      const prefersDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      el.classList.toggle("dark", prefersDark);
      el.style.colorScheme = prefersDark ? "dark" : "light";
    }
  }, [themeFromToolbar]);

  const isDark =
    themeFromToolbar === "dark" ||
    (themeFromToolbar === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  /**
   * Фон/текст канваса — на семантических токенах Kinetic Portfolio System
   * (`--color-background` / `--color-on-background` из
   * `packages/config-tailwind/tailwind.css`), чтобы фон Storybook всегда
   * совпадал с фоном компонентов.
   */
  return (
    <div
      className={isDark ? "dark" : ""}
      style={{
        minHeight: "100vh",
        background: "var(--color-background)",
        color: "var(--color-on-background)",
        fontFamily: "var(--font-sans)",
        transition:
          "background-color 400ms cubic-bezier(0.4, 0, 0.2, 1), color 400ms cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      <Story />
    </div>
  );
};

const preview: Preview = {
  decorators: [ThemeDecorator],

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
      layout: 'fullscreen',
    },

    backgrounds: {
      default: "dark",
      // Статические hex-значения токена `--color-background` Kinetic
      // Portfolio System: dark #0b1325 / light #f6f8ff;
      // CSS-переменные здесь использовать нельзя — Storybook
      // подставляет значение напрямую в style фрейма.
      values: [
        { name: "Dark", value: "#0b1325" },
        { name: "Light", value: "#f6f8ff" },
      ],
    },

    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/",
      },
    },

    a11y: {
      config: {
        rules: [{ id: "color-contrast", enabled: true }],
      },
    },
  },

  globalTypes: {
    theme: {
      name: "Тема / Theme",
      description: "Переключение Dark / Light режима",
      defaultValue: "dark",
      toolbar: {
        icon: "paintbrush",
        items: [
          { value: "dark", title: "🌙 Тёмная (Dark)", left: "🌙" },
          { value: "light", title: "☀️ Светлая (Light)", left: "☀️" },
          { value: "system", title: "🖥️ Системная (System)", left: "🖥️" },
        ],
        dynamicTitle: true,
      },
    },
  },

  tags: ["autodocs"],
};

export default preview;
