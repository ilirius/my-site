'use client';

import { AmbientGlow } from '@/src/features/cursor-glow';
import { useActiveSection } from '@/src/features/nav';
import { SettingsBottomSheet } from '@/src/features/settings-sheet';
import { ThemeToggle } from '@/src/features/theme';
import { BottomNavBar } from '@/src/widgets/bottom-nav';
import { ExperienceTimeline } from '@/src/widgets/experience-timeline';
import { Footer } from '@/src/widgets/footer';
import { Hero } from '@/src/widgets/hero';
import { VerticalDock } from '@/src/widgets/side-nav';
import { SummarySection } from '@/src/widgets/summary';

/**
 * Страница главной (`/`) — слой `pages` FSD (design.md §10 «Routing»,
 * §11.3 «Active section»; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/pages-and-routing/spec.md`
 * — «Секция «Главная» (Hero)», «Секция «Краткое резюме» (#about)»,
 * «Секция «Опыт & Проекты» (#timeline-section)», «Футер с контактными
 * ссылками»; `specs/navigation-shell/spec.md` — «Адаптивное разделение
 * контента (Layout)», «Связь навигации с секциями страницы»).
 *
 * Контракт композиции (design.md §10, `/`):
 * - единственный клиентский слой маршрута: вызывает `useActiveSection` из
 *   `features/nav`, который через `IntersectionObserver` пишет активную секцию
 *   `#about` / `#timeline-section` в сквозное состояние приложения
 *   (`shared/model/app-state`), поэтому `VerticalDock` и `BottomNavBar`
 *   подсвечивают один и тот же пункт;
 * - `<AmbientGlow variant="field" />` рендерит фоновый слой `.bg-glow`
 *   (design.md §11.1) и лежит вне `<main>`, чтобы не участвовать в потоке
 *   контента;
 * - единственный landmark `<main id="main">` на странице (design.md §14):
 *   `max-w-container-max`, центрирование, `px-margin-mobile pt-16 pb-[140px]`
 *   на мобильном (нижний отступ компенсирует плавающий `BottomNavBar`) и
 *   `md:px-gutter md:pr-[100px] md:pt-32 md:pb-section-gap` от брейкпоинта
 *   `md` (правый отступ `pr-[100px]` отводит контент от `VerticalDock`);
 * - порядок секций: `Hero` → `SummarySection` (`id="about"`) →
 *   `ExperienceTimeline` (`id="timeline-section"`) → `Footer`;
 * - навигационная оболочка (`VerticalDock`, `BottomNavBar`) и шторка настроек
 *   с `ThemeToggle` в слоте `children` живут на уровне страницы: фичи не
 *   импортируют друг друга (design.md §8).
 *
 * Якорей `#experience`, `#projects`, `#tech-stack`, `#contact` на странице нет
 * — они удалены спецификацией `pages-and-routing`.
 */
export function HomePage() {
  useActiveSection();

  return (
    <>
      <AmbientGlow variant="field" />
      <main
        id="main"
        className="relative z-10 mx-auto w-full max-w-container-max px-margin-mobile pt-16 pb-[140px] md:px-gutter md:pr-[100px] md:pt-32 md:pb-section-gap"
      >
        <Hero />
        <SummarySection />
        <ExperienceTimeline />
      </main>
      <Footer />
      <VerticalDock />
      <BottomNavBar />
      <SettingsBottomSheet>
        <ThemeToggle />
      </SettingsBottomSheet>
    </>
  );
}
