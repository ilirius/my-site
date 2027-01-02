import { MetricCard, TagItem } from '@repo/ui';

import type { ProjectDetail } from '@/src/entities/project';

export interface ArchitectureSectionProps {
  /** Проект детальной страницы: секция читает `metrics`, `architecture` и `tags`. */
  project: ProjectDetail;
}

/**
 * Секция «Архитектура & Производительность» детальной страницы проекта
 * (`design.md` §8, §12, §14; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/project-detail-page/spec.md`
 * — «Блок «Архитектура & Производительность»»).
 *
 * Контракт:
 * - серверный компонент без `'use client'`, хуков и состояния;
 * - корень — `<section>` на фоне `bg-surface-container-low` со скруглением
 *   `rounded-2xl`, рамкой `border border-white/5`, `p-8` и `overflow-hidden`
 *   (`relative`, чтобы декоративный градиент не выходил за скругление);
 * - декоративный слой `pointer-events-none absolute inset-0 bg-gradient-to-br
 *   from-primary/5 to-transparent` помечен `aria-hidden="true"`; контентные
 *   колонки подняты через `z-10`;
 * - левая колонка `md:col-span-4`: `h3` «Архитектура & Производительность» в
 *   ступени `text-headline-md` с единственным цветовым классом `text-primary`
 *   — исправление дефекта макета `text-on-surface` + `text-primary`
 *   одновременно (`design.md` §12);
 * - правая колонка `md:col-span-8 flex flex-col gap-8`:
 *   1. сетка метрик `grid-cols-1 sm:grid-cols-2 gap-6` (единственный `sm:`
 *      брейкпоинт макета) из `MetricCard` с ключом `metric.label`;
 *   2. абзац `project.architecture` в `text-body-lg text-on-surface-variant`;
 *   3. теги технологий `project.tags` в `flex flex-wrap gap-3` через
 *      `TagItem variant="neutral"` (ключ — сам тег);
 * - локальных строк кроме заголовка «Архитектура & Производительность»,
 *   ссылок `next/link`, изображений и `data-testid` в секции нет.
 */
export function ArchitectureSection({ project }: ArchitectureSectionProps) {
  return (
    <section className="relative grid grid-cols-1 items-start gap-8 overflow-hidden rounded-2xl border border-white/5 bg-surface-container-low p-8 md:grid-cols-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"
      />

      <div className="z-10 md:col-span-4">
        <h3 className="text-headline-md text-primary">
          Архитектура &amp; Производительность
        </h3>
      </div>

      <div className="z-10 flex flex-col gap-8 md:col-span-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {project.metrics.map((metric) => (
            <MetricCard
              key={metric.label}
              value={metric.value}
              label={metric.label}
            />
          ))}
        </div>

        <p className="text-body-lg text-on-surface-variant">
          {project.architecture}
        </p>

        <div className="flex flex-wrap gap-3">
          {project.tags.map((tag) => (
            <TagItem key={tag} text={tag} variant="neutral" />
          ))}
        </div>
      </div>
    </section>
  );
}
