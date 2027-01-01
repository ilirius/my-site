import type { StorybookConfig } from "@storybook/nextjs-vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Storybook 11 — Хост: apps/docs (дизайн-система «Kinetic Portfolio System»).
 * Истории: packages/ui/src/** (физически в соседнем пакете).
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
    name: "@storybook/nextjs-vite",
    options: {},
  },

  features: {
    experimentalRSC: true,
  },

  /**
   * Статика `apps/web/public` раздаётся с корня (`/`), поэтому сторис
   * используют те же URL изображений `/images/...`, что и продакшен
   * (`apps/web/app/**`). Путь `from` разрешается от каталога
   * `apps/docs/.storybook`.
   */
  staticDirs: [{ from: "../../web/public", to: "/" }],

  docs: {
    autodocs: "tag",
  },

  /**
   * Резолвинг алиасов @repo/* в Vite — чтобы Storybook
   * видел Tailwind-конфиг и компоненты из соседнего пакета.
   */
  viteFinal: async (config) => {
    const projectAliases = [
      // Подпуть объявляется ПЕРЕД `@repo/ui`: alias-массив Vite
      // применяется по порядку, и более общий ключ перехватил бы `@repo/ui/quarks/fonts`.
      {
        find: "@repo/ui/quarks/fonts",
        replacement: path.resolve(
          __dirname,
          "../../../packages/ui/src/quarks/fonts/index.ts",
        ),
      },
      {
        find: "@repo/config-tailwind",
        replacement: path.resolve(__dirname, "../../../packages/config-tailwind"),
      },
      {
        find: "@repo/ui",
        replacement: path.resolve(__dirname, "../../../packages/ui/src/index.ts"),
      },
    ];

    const existingAliases = Array.isArray(config.resolve?.alias)
      ? config.resolve.alias
      : Object.entries(config.resolve?.alias ?? {}).map(
          ([find, replacement]) => ({
            find,
            replacement: replacement as string,
          }),
        );

    config.resolve = config.resolve ?? {};
    config.resolve.alias = [...projectAliases, ...existingAliases];

    /**
     * Обход бага `vite-plugin-storybook-nextjs`: виртуальный модуль `next/font/local`
     * превращается в чанк с именем из base64-опций шрифта (у quark'ов Inter и
     * Geist Mono это длинный JSON с массивом `fallback`), и имя файла превышает
     * лимит ФС (ENAMETOOLONG). Оставляем в имени файла только хеш.
     */
    config.build = config.build ?? {};
    config.build.rollupOptions = {
      ...config.build.rollupOptions,
      output: {
        ...config.build.rollupOptions?.output,
        chunkFileNames: "assets/[hash].js",
      },
    };

    return config;
  },
};

export default config;
