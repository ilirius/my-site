import Image from 'next/image';

import { GlassPanel } from '@repo/ui';

import type { ProjectDetail } from '@/src/entities/project';

export interface SolutionGridProps {
  /** Проект детальной страницы: секция читает только `solutions` (по схеме — ровно две). */
  project: ProjectDetail;
}

/**
 * Секция «Интерфейсные Решения» детальной страницы проекта (`design.md`
 * §8, §12, §13, §14; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/project-detail-page/spec.md`
 * — «Блок «Интерфейсные Решения»»).
 *
 * Контракт:
 * - серверный компонент без `'use client'`, хуков и состояния;
 * - корень — `<section className="flex flex-col gap-12">` (48px между
 *   заголовком и сеткой карточек, `.stitch/extracted/report-project.md` §2.5);
 * - заголовок `h3` «Интерфейсные Решения» в ступени `text-headline-md`, без
 *   sticky (`design.md` §14 — h2/h3-уровень блока на странице проекта);
 * - сетка `grid-cols-1 md:grid-cols-2 gap-8`: две колонки от `md`, одна на
 *   мобильном (сценарий «Сетка карточек»);
 * - карточка — `GlassPanel` (`hoverGlow`, `padding="none"`) с собственными
 *   отступами `p-4` и `flex flex-col gap-4`; ключ списка — `solution.title`
 *   (уникален в контенте и стабилен между рендерами);
 * - изображение — `next/image` с `fill` внутри фиксированной обёртки
 *   `relative h-64 w-full overflow-hidden rounded-lg bg-surface-container-lowest`
 *   (h-64 = 256px), `sizes="(min-width: 768px) 50vw, 100vw"` и
 *   `object-cover opacity-70` (`design.md` §13 — строковые пути `/images/...`,
 *   `unoptimized: true` для статического экспорта);
 * - текстовый блок `px-2`: `h4` в ступени `text-title-md` (20px/1.3/700) —
 *   исправление дефекта макета `text-headline-md text-xl` (`design.md` §12),
 *   описание — `text-body-sm text-on-surface-variant`;
 * - локальных строк кроме заголовка «Интерфейсные Решения», ссылок
 *   `next/link` и `data-testid` в секции нет.
 */
export function SolutionGrid({ project }: SolutionGridProps) {
  return (
    <section className="flex flex-col gap-12">
      <h3 className="text-headline-md text-on-surface">Интерфейсные Решения</h3>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {project.solutions.map((solution) => (
          <GlassPanel
            key={solution.title}
            hoverGlow
            padding="none"
            className="flex flex-col gap-4 p-4"
          >
            <div className="relative h-64 w-full overflow-hidden rounded-lg bg-surface-container-lowest">
              <Image
                src={solution.image.src}
                alt={solution.image.alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover opacity-70"
              />
            </div>

            <div className="px-2">
              <h4 className="mb-2 text-title-md text-on-surface">
                {solution.title}
              </h4>
              <p className="text-body-sm text-on-surface-variant">
                {solution.description}
              </p>
            </div>
          </GlassPanel>
        ))}
      </div>
    </section>
  );
}
