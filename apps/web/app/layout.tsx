import type { Metadata } from 'next';
import { inter, geistMono } from '@repo/ui/quarks/fonts';

import { profile } from '@/src/entities/profile';
import { WebVitals } from '@/src/features/web-vitals';
import { AppStateProvider } from '@/src/shared/model';
import '@/src/styles/globals.css';

/**
 * Корневой layout приложения (design.md §10, §14).
 *
 * Отвечает за:
 * - шрифты: CSS-переменные `inter` / `geistMono` на `<html lang="ru">`;
 * - тему: inline-скрипт первичной отрисовки первым ребёнком `<body>` (design.md §4.3) —
 *   выставляет класс `.dark` до гидратации, поэтому на `<html>` обязателен
 *   `suppressHydrationWarning`; `AppStateProvider` дальше владеет тем же
 *   контрактом (`localStorage` ключ `theme`, `prefers-color-scheme`);
 * - базовые токены тела: `bg-background text-on-surface font-sans antialiased`;
 * - SEO: `metadata` (шаблон заголовка, описание, `metadataBase`, `openGraph`,
 *   `alternates.canonical`) — design.md §14;
 * - метрики Web Vitals (`WebVitals`).
 */

/**
 * Скрипт первичной отрисовки темы — дословно из design.md §4.3.
 * Выполняется синхронно до первой отрисовки, чтобы не было вспышки светлой темы
 * (flash of unstyled content — отсюда имя константы).
 * Ключ `theme` и значения `dark` / `light` / `system` синхронизированы с
 * `THEME_STORAGE_KEY` и `ThemeModeSchema` в `src/shared/model/app-state.tsx`.
 */
const ANTI_FOUC_SCRIPT = `(function () {
  try {
    var t = localStorage.getItem('theme') || 'dark';
    var dark = t === 'dark' || (t === 'system' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) { document.documentElement.classList.add('dark'); }
})();`;

const SITE_NAME = 'Иван Гаврилов';
const TITLE_DEFAULT = `${SITE_NAME} — ${profile.role}`;
const DESCRIPTION = `${profile.role} — портфолио: высоконагруженные системы и архитектурные решения для данных.`;

export const metadata: Metadata = {
  // Статический экспорт (`output: "export"`) публикуется на GitHub Pages —
  // отсюда абсолютный origin для `openGraph.url` / `og:image` и canonical.
  metadataBase: new URL('https://ilirius.github.io'),
  title: {
    default: TITLE_DEFAULT,
    template: `%s — ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    siteName: SITE_NAME,
    title: TITLE_DEFAULT,
    description: DESCRIPTION,
    url: '/',
    images: [{ url: profile.avatar.src, alt: profile.avatar.alt }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable}`}
    >
      <body className="bg-background text-on-surface font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: ANTI_FOUC_SCRIPT }} />
        <AppStateProvider>
          <WebVitals />
          {children}
        </AppStateProvider>
      </body>
    </html>
  );
}
