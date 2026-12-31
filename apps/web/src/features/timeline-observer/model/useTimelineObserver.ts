'use client';

import { useEffect, useState } from 'react';

/** Селектор записей ленты опыта (`.timeline-item` в макете, report-home §3.1). */
export const TIMELINE_ITEM_SELECTOR = '.timeline-item';

/** Селектор точки ленты: записи без неё не наблюдаются. */
export const TIMELINE_DOT_SELECTOR = '.timeline-dot';

const OBSERVER_OPTIONS: IntersectionObserverInit = {
  root: null,
  rootMargin: '-50% 0px -50% 0px',
  threshold: 0,
};

/**
 * Отслеживает, какие записи ленты опыта пересекают центральную линию вьюпорта
 * (design.md §11.2).
 *
 * Возвращает `ReadonlySet<string>` идентификаторов активных записей
 * (`id` элемента `.timeline-item`); `ExperienceTimeline` передаёт его в
 * `<TimelineDot active={active.has(entry.id)} />`.
 *
 * Особенности:
 * - `rootMargin: '-50% 0px -50% 0px'`, `threshold: 0` — как в макете;
 * - записи без `.timeline-dot` пропускаются: макет падал с `TypeError` при
 *   попытке добавить класс отсутствующей точке;
 * - записи без `id` (и без `data-timeline-id`) пропускаются — их нечем
 *   сопоставить с моделью.
 */
export function useTimelineObserver(
  selector: string = TIMELINE_ITEM_SELECTOR,
): ReadonlySet<string> {
  const [activeIds, setActiveIds] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const items = Array.from(
      document.querySelectorAll<HTMLElement>(selector),
    ).filter((item) => item.querySelector(TIMELINE_DOT_SELECTOR) !== null);

    if (items.length === 0) return;

    const idByElement = new Map<Element, string>();
    for (const item of items) {
      const id = item.id || item.dataset.timelineId;
      if (id) idByElement.set(item, id);
    }

    if (idByElement.size === 0) return;

    const observer = new IntersectionObserver((entries) => {
      setActiveIds((previous) => {
        const next = new Set(previous);
        let changed = false;

        for (const entry of entries) {
          const id = idByElement.get(entry.target);
          if (!id) continue;

          if (entry.isIntersecting) {
            if (!next.has(id)) {
              next.add(id);
              changed = true;
            }
            continue;
          }

          if (next.has(id)) {
            next.delete(id);
            changed = true;
          }
        }

        return changed ? next : previous;
      });
    }, OBSERVER_OPTIONS);

    for (const item of idByElement.keys()) {
      observer.observe(item);
    }

    return () => observer.disconnect();
  }, [selector]);

  return activeIds;
}
