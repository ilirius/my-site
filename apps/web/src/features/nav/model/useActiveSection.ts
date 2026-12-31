'use client';

import { useEffect } from 'react';

import type { ActiveSection } from '@/src/shared/lib/schemas';
import { useActiveSection as useActiveSectionState } from '@/src/shared/model/app-state';

/**
 * Соответствие «id секции главной страницы → активный раздел навигации»
 * (design.md §11.3, `navigation-shell`: «Связь навигации с секциями»).
 */
export const ACTIVE_SECTION_TARGETS: readonly {
  readonly id: string;
  readonly section: ActiveSection;
}[] = [
  { id: 'about', section: 'about' },
  { id: 'timeline-section', section: 'projects' },
];

const OBSERVER_OPTIONS: IntersectionObserverInit = {
  root: null,
  rootMargin: '-50% 0px -50% 0px',
  threshold: 0,
};

/** Раздел по умолчанию, когда центральную линию вьюпорта не пересекает ни одна секция. */
const FALLBACK_SECTION: ActiveSection = 'home';

/**
 * Отслеживает активную секцию главной страницы и пишет её в сквозное
 * состояние приложения (`shared/model/app-state`), чтобы `VerticalDock` и
 * `BottomNavBar` подсвечивали один и тот же пункт.
 *
 * Секции наблюдаются с `rootMargin: '-50% 0px -50% 0px'` и `threshold: 0`:
 * активной становится секция, пересекающая центральную линию вьюпорта.
 * Если ни одна секция не пересекает центр (hero или футер главной), активным
 * становится `home` — значение по умолчанию. Если якорей на странице нет
 * (детальная страница проекта), хук не вмешивается в состояние: `activeSection`
 * фиксируется на `projects` на уровне страницы.
 */
export function useActiveSection(): void {
  const { setActiveSection } = useActiveSectionState();

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const targets: { element: Element; section: ActiveSection }[] = [];

    for (const target of ACTIVE_SECTION_TARGETS) {
      const element = document.getElementById(target.id);
      if (element) targets.push({ element, section: target.section });
    }

    if (targets.length === 0) return;

    const sectionByElement = new Map<Element, ActiveSection>(
      targets.map(({ element, section }) => [element, section]),
    );
    const visibleSections = new Set<ActiveSection>();

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const section = sectionByElement.get(entry.target);
        if (!section) continue;

        if (entry.isIntersecting) {
          visibleSections.add(section);
        } else {
          visibleSections.delete(section);
        }
      }

      if (visibleSections.has('projects')) {
        setActiveSection('projects');
        return;
      }

      if (visibleSections.has('about')) {
        setActiveSection('about');
        return;
      }

      setActiveSection(FALLBACK_SECTION);
    }, OBSERVER_OPTIONS);

    for (const { element } of targets) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [setActiveSection]);
}

/** Псевдоним с явным именем: не конфликтует с `useActiveSection` из app-state. */
export const useActiveSectionObserver = useActiveSection;
