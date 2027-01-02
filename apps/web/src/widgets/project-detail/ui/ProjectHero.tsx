import Image from 'next/image';

import type { ProjectDetail } from '@/src/entities/project';

export interface ProjectHeroProps {
  /** Проект детальной страницы (`portfolio-content`, схема `ProjectDetail`). */
  project: ProjectDetail;
}

/**
 * `ProjectHero` — hero-секция страницы проекта (design.md §10, §12, §14;
 * OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/project-detail-page/spec.md`
 * — «Hero проекта»; макет `.stitch/extracted/report-project.md` §2.3).
 *
 * Контракт:
 * - серверный компонент без `'use client'`, хуков и состояния: данные проекта
 *   приходят пропсом `project` из `entities/project`;
 * - корень — `<section className="flex flex-col gap-8">` (интервал 32px);
 * - ряд бейджей: категория в цвете `primary` (`border-primary/20`) и год в
 *   нейтральном оформлении (`border-white/5`), оба — `glass-panel`,
 *   `rounded-full` и `text-label-caps`;
 * - `h1` — единственный заголовок первого уровня на странице (бренд в
 *   `ProjectHeader` — `<span>`, design.md §12); размер адаптивный:
 *   `text-display-lg-mobile` до `md`, `md:text-display-lg` от `md`;
 * - описание `project.summary` ограничено `max-w-2xl`;
 * - обложка `project.cover` — `next/image` с `fill` внутри обёртки
 *   `h-96` (384px) + `rounded-xl` + `glass-panel glow-border`; `priority`
 *   снимает ленивую загрузку (LCP-изображение), `sizes` соответствует ширине
 *   контейнера `container-max`, `opacity-80 mix-blend-screen` впекает
 *   картинку в тёмный фон (design.md §13);
 * - локальных строк, ссылок и `next/link` в секции нет.
 */
export function ProjectHero({ project }: ProjectHeroProps) {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex gap-4">
        <span className="glass-panel rounded-full border border-primary/20 px-4 py-2 text-label-caps text-primary">
          {project.category}
        </span>
        <span className="glass-panel rounded-full border border-white/5 px-4 py-2 text-label-caps text-on-surface-variant">
          {project.year}
        </span>
      </div>

      <h1 className="text-display-lg-mobile text-on-surface md:text-display-lg">
        {project.title}
      </h1>

      <p className="max-w-2xl text-body-lg text-on-surface-variant">
        {project.summary}
      </p>

      <div className="glass-panel glow-border relative mt-8 h-96 w-full overflow-hidden rounded-xl">
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          fill
          priority
          sizes="(min-width: 1200px) 1152px, 100vw"
          className="object-cover opacity-80 mix-blend-screen"
        />
      </div>
    </section>
  );
}
