'use client';

import { useEffect } from 'react';

import type { ProjectDetail } from '@/src/entities/project';
import { AmbientGlow } from '@/src/features/cursor-glow';
import { SettingsBottomSheet } from '@/src/features/settings-sheet';
import { ThemeToggle } from '@/src/features/theme';
import { useActiveSection } from '@/src/shared/model/app-state';
import { BottomNavBar } from '@/src/widgets/bottom-nav';
import { Footer } from '@/src/widgets/footer';
import {
  ArchitectureSection,
  ChallengeSection,
  ProjectHeader,
  ProjectHero,
  SolutionGrid,
} from '@/src/widgets/project-detail';
import { VerticalDock } from '@/src/widgets/side-nav';

export interface ProjectDetailPageProps {
  /** Проект детальной страницы из реестра `entities/project` (схема `ProjectDetail`). */
  project: ProjectDetail;
}

/**
 * `ProjectDetailPage` — страница слоя `pages` для маршрута `/projects/[slug]`
 * (design.md §10, §11.3, §14; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/project-detail-page/spec.md`
 * — «Курсорное свечение страницы проекта», «Сетка и отступы страницы проекта»;
 * макет `.stitch/extracted/report-project.md` §2).
 *
 * Контракт:
 * - клиентский компонент (`'use client`) только из-за фиксации активного
 *   раздела навигации: design.md §11.3 требует, чтобы на странице проекта
 *   `activeSection` был равен `projects` — иначе `VerticalDock` / `BottomNavBar`
 *   подсветили бы «Главная»; эффект с пустым по сути набором зависимостей
 *   (`setActiveSection` стабилен — `useCallback` в `shared/model/app-state`)
 *   выставляет раздел один раз при монтировании;
 * - композиция (design.md §10): `AmbientGlow variant="spot"` (круглое
 *   свечение 600px, сценарий «Курсорное свечение страницы проекта»),
 *   `ProjectHeader`, `<main id="main">` с секциями проекта, `Footer`,
 *   `VerticalDock` с кнопкой «Назад» (`/#timeline-section`), `BottomNavBar`,
 *   `SettingsBottomSheet` со слотом `ThemeToggle`;
 * - `SettingsBottomSheet` монтируется здесь, потому что кнопка «Настройки» в
 *   `ProjectHeader` открывает шторку через общее состояние приложения
 *   (`shared/model/app-state`), а не через локальные пропсы;
 * - `<main id="main">` — единственный landmark `main` страницы (design.md §14),
 *   ограничен `max-w-container-max`, с горизонтальными отступами
 *   `px-margin-mobile` (16px) и `md:px-gutter` (24px), вертикальными
 *   `section-gap` (120px) и компенсацией `md:pr-[100px]` под фиксированный
 *   `VerticalDock` (сценарий «Компенсация боковой навигации»);
 * - данные проекта приходят готовым пропсом `project` из серверного
 *   `app/projects/[slug]/page.tsx` — сетевых запросов и локальных строк
 *   контента на этом слое нет.
 */
export function ProjectDetailPage({ project }: ProjectDetailPageProps) {
  const { setActiveSection } = useActiveSection();

  useEffect(() => {
    setActiveSection('projects');
  }, [setActiveSection]);

  return (
    <>
      <AmbientGlow variant="spot" />
      <ProjectHeader />
      <main
        id="main"
        className="mx-auto flex w-full max-w-container-max flex-col gap-section-gap px-margin-mobile pt-section-gap pb-section-gap md:px-gutter md:pr-[100px]"
      >
        <ProjectHero project={project} />
        <ChallengeSection project={project} />
        <SolutionGrid project={project} />
        <ArchitectureSection project={project} />
      </main>
      <Footer />
      <VerticalDock backHref="/#timeline-section" />
      <BottomNavBar />
      <SettingsBottomSheet>
        <ThemeToggle />
      </SettingsBottomSheet>
    </>
  );
}
