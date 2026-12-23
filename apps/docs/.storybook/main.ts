import type { StorybookConfig } from "@storybook/nextjs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Storybook 10 — Хост: apps/docs
 * Истории: packages/ui/src/** (физически в соседнем пакете)
 */
const config: StorybookConfig = {
  stories: [
    "../../../packages/ui/src/**/*.mdx",
    "../../../packages/ui/src/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    "../src/stories/**/*.mdx",
    "../src/stories/**/*.stories.@(js|jsx|mjs|ts|tsx)",
  ],

  addons: [
    // В Storybook 10 все аддоны встроены в ядро
    // (essentials, interactions, a11y, links)
  ],

  framework: {
    name: "@storybook/nextjs",
    options: {},
  },

  features: {
    experimentalRSC: true,
  },

  docs: {
    autodocs: "tag",
  },

  /**
   * Резолвинг алиасов @repo/* — чтобы Storybook
   * видел Tailwind-конфиг и компоненты из соседнего пакета.
   */
  webpackFinal: async (config) => {
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...config.resolve.alias,
      // Подпуть объявляется ПЕРЕД `@repo/ui`: webpack сверяет alias
      // по префиксу, и более общий ключ перехватил бы `@repo/ui/quarks/fonts`.
      "@repo/ui/quarks/fonts": path.resolve(
        __dirname,
        "../../../packages/ui/src/quarks/fonts/index.ts",
      ),
      "@repo/config-tailwind": path.resolve(
        __dirname,
        "../../../packages/config-tailwind",
      ),
      "@repo/ui": path.resolve(__dirname, "../../../packages/ui/src/index.ts"),
    };
    return config;
  },
};

export default config;
