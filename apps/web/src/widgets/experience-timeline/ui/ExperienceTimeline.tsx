'use client';

import Image from 'next/image';

import { ProjectCard, TimelineDot } from '@repo/ui';

import { experienceEntries } from '@/src/entities/experience';
import { useTimelineObserver } from '@/src/features/timeline-observer';

/**
 * Секция «Опыт & Проекты» (`#timeline-section`) главной страницы
 * (design.md §7, §8, §11.2; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/pages-and-routing/spec.md`
 * — «Секция «Опыт & Проекты» (#timeline-section)»).
 *
 * Контракт:
 * - единственный клиентский виджет (`'use client'`): он вызывает
 *   `useTimelineObserver` из `features/timeline-observer` и передаёт
 *   `ReadonlySet<string>` активных записей в `<TimelineDot active={…} />`;
 *   собственных эффектов, состояния и DOM-запросов у виджета нет;
 * - корень — `<section id="timeline-section">`, связанный с заголовком через
 *   `aria-labelledby="timeline-heading"`; заголовок `h2` — статическая
 *   UI-строка «Опыт & Проекты» в ступени `text-headline-md`, на mobile
 *   `mb-8`, с `md` — `mb-16` и `md:pl-[180px]` (выравнивание по колонке
 *   карточек);
 * - вертикальная линия — декоративный `<span aria-hidden="true">`:
 *   `left-[7px]` на mobile и `left-[150px]` с `md` (совпадает с центром
 *   точки ленты: `left-[-23px]` при `pl-6` на mobile, `left-[146px]` при
 *   `md:pl-0` на десктопе, точка `size-2` → центр x=150px);
 * - каждая запись — `<article id={entry.id} class="timeline-item …">`:
 *   `id` и класс `.timeline-item` нужны хуку-наблюдателю (он сопоставляет
 *   `item.id` с id активной записи), а `.timeline-dot` внутри записи
 *   обязателен — записи без точки наблюдатель пропускает;
 * - период и компания на mobile выводятся над карточками
 *   (`flex flex-col md:hidden`), на десктопе — в левой колонке
 *   `w-[150px]` со `sticky top-32` и выравниванием по правому краю
 *   (`items-end pr-8`);
 * - карточки проектов — молекулы `ProjectCard` из `@repo/ui` в колонке
 *   `md:pl-12`; `highlighted` берётся из `project.highlighted`, ссылка —
 *   `/projects/<slug>`, медиа-слот заполняется `next/image` с `fill`
 *   (`ProjectCard` сам оборачивает его в контейнер `relative`);
 * - отступы записей: `gap-10` на mobile и `md:gap-32` на десктопе;
 * - локальных строк, кроме заголовка секции, `next/link` и `data-testid`
 *   в секции нет — все данные приходят из `entities/experience`.
 */
export function ExperienceTimeline() {
  const activeIds = useTimelineObserver();

  return (
    <section
      id="timeline-section"
      aria-labelledby="timeline-heading"
      className="relative"
    >
      <h2
        id="timeline-heading"
        className="mb-8 text-headline-md text-on-surface md:mb-16 md:pl-[180px]"
      >
        Опыт &amp; Проекты
      </h2>

      <div className="relative md:flex">
        <span
          aria-hidden="true"
          className="absolute top-4 bottom-0 left-[7px] z-0 w-px bg-white/10 md:top-0 md:left-[150px]"
        />

        <div className="relative z-10 flex flex-col gap-10 pl-6 md:w-full md:gap-32 md:pl-0">
          {experienceEntries.map((entry) => (
            <article
              id={entry.id}
              key={entry.id}
              className="timeline-item relative flex w-full flex-col md:flex-row"
            >
              <div className="mb-3 flex flex-col md:hidden">
                <span className="mb-1 text-label-caps text-primary">
                  {entry.period}
                </span>
                <span className="text-body-lg font-bold text-on-surface">
                  {entry.company}
                </span>
              </div>

              <TimelineDot
                active={activeIds.has(entry.id)}
                className="absolute top-2 left-[-23px] md:left-[146px]"
              />

              <div className="relative hidden w-[150px] flex-shrink-0 md:block">
                <div className="sticky top-32 flex flex-col items-end pr-8">
                  <span className="mb-1 text-label-caps text-primary">
                    {entry.period}
                  </span>
                  <span className="text-body-lg font-bold text-on-surface">
                    {entry.company}
                  </span>
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-4 md:gap-0 md:pl-12">
                {entry.projects.map((project) => (
                  <ProjectCard
                    key={project.slug}
                    title={project.title}
                    summary={project.summary}
                    tags={project.tags}
                    href={`/projects/${project.slug}`}
                    highlighted={project.highlighted}
                    media={
                      project.image ? (
                        <Image
                          src={project.image.src}
                          alt={project.image.alt}
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className="object-cover"
                        />
                      ) : undefined
                    }
                  />
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
