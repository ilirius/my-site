import type { Preview } from "@storybook/react";
import { useEffect } from "react";
import "@repo/config-tailwind/tailwind.css";

/**
 * Storybook Preview — базовый (дизайн-токены не выбраны).
 *
 * Декоратор темы (dark / light / system) оставлен; i18n (RU/EN) удалён.
 * До выбора дизайн-системы используются нейтральные значения.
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

  return (
    <div
      className={isDark ? "dark" : ""}
      style={{
        minHeight: "100vh",
        background: isDark ? "#131313" : "#f5f5f7",
        color: isDark ? "#f5f5f7" : "#131313",
        fontFamily: "system-ui, -apple-system, sans-serif",
        transition: "background-color 400ms cubic-bezier(0.4, 0, 0.2, 1)",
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
    },

    backgrounds: {
      default: "dark",
      values: [
        { name: "Dark", value: "#131313" },
        { name: "Light", value: "#f5f5f7" },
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
