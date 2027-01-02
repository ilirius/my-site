import type { Metadata } from 'next';
import Link from 'next/link';

/**
 * Страница 404 (design.md §10, §14; delta `pages-and-routing`, сценарий
 * «Неизвестный slug» → `/projects/nonexistent` отдаёт 404).
 *
 * При статическом экспорте (`output: "export"`) этот файл превращается в
 * `out/404.html` — его отдаёт GitHub Pages для любого несуществующего маршрута.
 * Заголовок использует шаблон `%s — Иван Гаврилов` из `app/layout.tsx`.
 *
 * Доступность (design.md §14): единственный `<main id="main">` — цель перехода
 * «к содержимому», `h1` с `display-lg`, ссылка возврата с видимым
 * `focus-visible` кольцом.
 */
export const metadata: Metadata = {
  title: 'Страница не найдена',
};

export default function NotFound() {
  return (
    <main
      id="main"
      className="px-margin-mobile md:px-gutter flex min-h-screen flex-col items-center justify-center gap-6 text-center"
    >
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">404</h1>
      <p className="text-body-lg text-on-surface-variant max-w-md">
        Запрошенная страница не существует.
      </p>
      <Link
        href="/"
        className="border-primary/20 bg-primary/10 text-body-sm text-primary hover:border-primary/40 hover:bg-primary/20 focus-visible:ring-primary/60 inline-flex items-center justify-center rounded-full border px-6 py-3 transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        На главную
      </Link>
    </main>
  );
}
