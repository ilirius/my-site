import { GlassPanel } from '@repo/ui';

import type { ProjectDetail } from '@/src/entities/project';

export interface ChallengeSectionProps {
  /** Проект детальной страницы: секция читает только `challenge`. */
  project: ProjectDetail;
}

/**
 * Секция «Вызов» детальной страницы проекта (`design.md` §8, §12, §14;
 * OpenSpec `openspec/changes/adopt-kinetic-portfolio-layout/specs/project-detail-page/spec.md`
 * — «Блок «Вызов»»).
 *
 * Контракт:
 * - серверный компонент без `'use client'`, хуков и состояния;
 * - корень — 12-колоночная сетка `md:grid-cols-12` (`items-start`, `gap-8`),
 *   на мобильном одна колонка (сценарий «Мобильная раскладка блока»);
 * - левая колонка `md:col-span-4`: `h3` «Вызов» в ступени `text-headline-md`,
 *   `md:sticky md:top-32` (128px от верха — 80px sticky-хедер + 48px зазор,
 *   см. `.stitch/extracted/report-project.md` §2.4); sticky включается только
 *   с `md`, на мобильном заголовок остаётся в потоке;
 * - правая колонка `md:col-span-8`: `GlassPanel` (`hoverGlow` = `glow-border`,
 *   `padding="card"` = `p-card-padding`) с фоном `surface-container-lowest`,
 *   `relative overflow-hidden` — чтобы градиентная полоса не выходила за
 *   скругление `rounded-xl`;
 * - акцентная вертикальная полоса 4px слева (`w-1 bg-gradient-to-b
 *   from-primary to-transparent`) декоративна: `aria-hidden="true"`;
 * - текст вызова — `project.challenge` в `text-body-lg
 *   text-on-surface-variant`; локальных строк кроме заголовка «Вызов»,
 *   ссылок `next/link` и `data-testid` в секции нет.
 */
export function ChallengeSection({ project }: ChallengeSectionProps) {
  return (
    <section className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
      <div className="md:col-span-4">
        <h3 className="text-headline-md text-on-surface md:sticky md:top-32">
          Вызов
        </h3>
      </div>

      <div className="flex flex-col gap-6 md:col-span-8">
        <GlassPanel
          hoverGlow
          padding="card"
          className="relative overflow-hidden bg-surface-container-lowest"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary to-transparent"
          />
          <p className="text-body-lg text-on-surface-variant">
            {project.challenge}
          </p>
        </GlassPanel>
      </div>
    </section>
  );
}
