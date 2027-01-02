import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ProjectDetailPage } from '@/src/_pages/project-detail';
import { getProjectBySlug, PROJECT_SLUGS } from '@/src/entities/project';

/**
 * Маршрут детальной страницы проекта `/projects/[slug]` (design.md §10, §14;
 * OpenSpec `openspec/changes/adopt-kinetic-portfolio-layout/specs/pages-and-routing/spec.md`
 * — «Маршрут детальной страницы проекта», «Статическая генерация подстраниц
 * проектов»).
 *
 * Контракт:
 * - серверный компонент App Router: `params` — `Promise<{ slug: string }>`
 *   (Next 16), поэтому и `generateMetadata`, и сама страница его `await`-ят;
 * - `dynamicParams = false` вместе с `output: "export"` и `trailingSlash: true`
 *   (уже в `next.config.js`) даёт на сборке `out/projects/<slug>/index.html`
 *   для каждого slug из `PROJECT_SLUGS`; неизвестный slug отдаётся
 *   статическим `out/404.html` (`app/not-found.tsx`);
 * - `generateStaticParams()` берёт список slug из реестра `entities/project`
 *   (единственный источник правды, без локальных списков строк);
 * - `generateMetadata()` — SEO уровня страницы (design.md §14): `title`
 *   проекта подставляется в шаблон `%s — Иван Гаврилов` из `app/layout.tsx`,
 *   `summary` идёт в `description`, обложка `cover` — в `openGraph.images`
 *   (абсолютный origin даёт `metadataBase` корневого layout);
 * - отсутствующий проект в метаданных даёт заголовок «Проект не найден», а в
 *   разметке — `notFound()`, то есть 404.
 */

export const dynamicParams = false;

/** Все статически генерируемые страницы проектов. */
export function generateStaticParams() {
  return PROJECT_SLUGS.map((slug) => ({ slug }));
}

/** Метаданные страницы проекта: заголовок, описание и `og:image` обложки. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: 'Проект не найден' };
  }

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: [{ url: project.cover.src, alt: project.cover.alt }],
    },
  };
}

/** Страница проекта: композиция слоя `pages` с данными из реестра проектов. */
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  return <ProjectDetailPage project={project} />;
}
