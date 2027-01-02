import { HomePage } from '@/src/_pages/home';

/**
 * Маршрут `/` — тонкая серверная обёртка над слоем `pages` FSD
 * (design.md §10 «Routing»: `/` → `apps/web/app/page.tsx` (server) →
 * `HomePage`).
 *
 * Слой называется `src/_pages`, а не `src/pages`, чтобы не конфликтовать с
 * Pages Router в Next.js. Метаданные (шаблон заголовка, описание,
 * `metadataBase`, `openGraph`) задаёт корневой `app/layout.tsx`, поэтому
 * собственный `metadata` маршруту не нужен. Вся клиентская интерактивность
 * (наблюдатель активной секции, фоновая подсветка курсора, шторка настроек)
 * живёт внутри `HomePage`.
 */
export default function Page() {
  return <HomePage />;
}
