import { GlassPanel, Icon } from '@repo/ui';

import { profile } from '@/src/entities/profile';

/**
 * Секция «Краткое резюме» (`#about`) главной страницы (design.md §7, §8;
 * OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/pages-and-routing/spec.md`
 * — «Секция «Краткое резюме» (#about)»).
 *
 * Контракт:
 * - серверный компонент без `'use client'`, хуков и состояния;
 * - корень — `<section id="about">`, связанный с заголовком через
 *   `aria-labelledby="about-heading"`; секция рендерится на обоих брейкпоинтах
 *   (дефект макета «Missing `#about` on desktop» из design.md §12): снизу
 *   `mb-16` на mobile и `mb-section-gap` (120px) начиная с `md`;
 * - заголовок `h2` — статическая UI-строка «Краткое резюме» в ступени
 *   `text-headline-md` (у профиля нет поля с названием секции);
 * - содержимое в `GlassPanel` из `@repo/ui`: классы `glass-panel rounded-xl` и
 *   `p-card-padding` добавляет сам атом, дублировать их не нужно;
 * - описание — `profile.summary.join(' ')` в `text-body-sm
 *   text-on-surface-variant` (предложения приходят из `entities/profile`);
 * - метаданные — две строки с декоративными иконками `location-on` и `work`
 *   (`size="xs"`, `aria-hidden` по умолчанию в атоме, так как `label` не задан):
 *   текст рядом несёт смысл, поэтому иконки не объявляются скринридерам;
 * - локальных строк локации/должности, `next/link`, `next/image` и
 *   `data-testid` в секции нет — все данные берутся из `profile`.
 */
export function SummarySection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="mb-16 md:mb-section-gap"
    >
      <h2
        id="about-heading"
        className="mb-6 text-headline-md text-on-surface"
      >
        Краткое резюме
      </h2>

      <GlassPanel className="flex flex-col gap-4">
        <p className="text-body-sm text-on-surface-variant">
          {profile.summary.join(' ')}
        </p>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Icon
              name="location-on"
              size="xs"
              className="shrink-0 text-primary"
            />
            <span className="text-body-sm text-on-surface">
              {profile.location}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Icon name="work" size="xs" className="shrink-0 text-primary" />
            <span className="text-body-sm text-on-surface">
              {profile.currentPosition}
            </span>
          </div>
        </div>
      </GlassPanel>
    </section>
  );
}
