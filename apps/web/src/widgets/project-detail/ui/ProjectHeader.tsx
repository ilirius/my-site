'use client';

import { NavItem, type IconName } from '@repo/ui';

import { profile } from '@/src/entities/profile';
import { useSettingsSheet } from '@/src/shared/model/app-state';

/**
 * Описание пункта горизонтального меню шапки страницы проекта.
 *
 * `label` — видимый текст и доступное имя пункта (`aria-label`),
 * `href` — единственный источник адреса (локальных строк в разметке нет),
 * `icon` — формально обязателен для `NavItem`, хотя `variant="header"`
 * иконку не рендерит (передаём осмысленное имя, а не пустышку).
 */
interface HeaderNavItem {
  readonly href: string;
  readonly label: string;
  readonly icon: IconName;
  readonly active: boolean;
}

/**
 * Пункты меню шапки в порядке спецификации (OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/project-detail-page/spec.md`
 * — «Верхняя навигационная панель страницы проекта»): «Главная», «Проекты»,
 * «Обо мне». Текущий раздел страницы проекта — «Проекты», поэтому только он
 * помечен `active` (цвет `primary`). Четвёртый пункт — кнопка настроек —
 * рендерится отдельно (см. комментарий в разметке).
 *
 * Объявлены на уровне модуля, чтобы массив не пересоздавался на каждый
 * рендер.
 */
const HEADER_ITEMS: readonly HeaderNavItem[] = [
  { href: '/', label: 'Главная', icon: 'home', active: false },
  {
    href: '/#timeline-section',
    label: 'Проекты',
    icon: 'account-tree',
    active: true,
  },
  { href: '/#about', label: 'Обо мне', icon: 'person', active: false },
];

/**
 * `ProjectHeader` — закреплённая верхняя панель страницы проекта
 * (design.md §10, §12, §14; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/project-detail-page/spec.md`
 * — «Верхняя навигационная панель страницы проекта»; макет
 * `.stitch/extracted/report-project.md` §2.1).
 *
 * Контракт:
 * - клиентский компонент (`'use client'`) без пропсов: читает видимость
 *   шторки настроек (`useSettingsSheet`) из `shared/model/app-state`;
 * - корень — `<header>` с `sticky top-0 z-50`, размытием `backdrop-blur-xl`,
 *   рамкой снизу `border-b border-white/5` и токеном `shadow-glow-spotlight`;
 *   несуществующие классы макета `docked`/`full-width` отброшены (design.md §12);
 * - внутренний контейнер высотой 80px (`h-20`), ограничен `max-w-container-max`
 *   и компенсирован справа `md:pr-[100px]` под фиксированный `VerticalDock`
 *   (design.md §12);
 * - бренд — `<span>`, а не `<h1>`: единственный `h1` страницы — заголовок
 *   проекта в `ProjectHero` (исправление дефекта макета, design.md §12);
 * - меню — `<nav aria-label="Меню страницы проекта">` с `hidden md:flex`:
 *   ниже брейкпоинта `md` остаётся только бренд; пункты — молекула `NavItem`
 *   (`variant="header"`, `text-body-sm`, активный — `text-primary font-bold`);
 * - кнопка настроек — локальный `<button type="button">`, потому что `NavItem`
 *   не пробрасывает `aria-expanded`/`aria-haspopup`; её классы повторяют
 *   неактивный `header`-вариант молекулы плюс focus-ring. Расширение `NavItem`
 *   этими ARIA-атрибутами — кандидат на будущее в `packages/ui`;
 * - `next/link`, локальные URL помимо `HEADER_ITEMS`, `data-testid`,
 *   собственные эффекты/состояние и `useMemo` в виджете отсутствуют.
 */
export function ProjectHeader() {
  const { isSettingsOpen, toggleSettings } = useSettingsSheet();

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-surface/40 backdrop-blur-xl shadow-glow-spotlight">
      <div className="mx-auto flex h-20 w-full max-w-container-max items-center px-margin-mobile md:px-gutter md:pr-[100px]">
        <span className="text-headline-md tracking-tighter text-on-surface">
          {profile.name}
        </span>

        <nav
          aria-label="Меню страницы проекта"
          className="ml-auto hidden items-center gap-8 md:flex"
        >
          {HEADER_ITEMS.map(({ href, label, icon, active }) => (
            <NavItem
              key={href}
              variant="header"
              icon={icon}
              label={label}
              href={href}
              active={active}
            />
          ))}

          {/*
            Кнопка настроек рендерится локально: `NavItem` не пробрасывает
            `aria-expanded`/`aria-haspopup`, а шторка настроек требует
            `aria-expanded="true"` на триггере. Классы повторяют неактивный
            `header`-вариант молекулы; расширение `NavItem` — кандидат на
            будущее в `packages/ui`.
          */}
          <button
            type="button"
            aria-label="Настройки"
            aria-expanded={isSettingsOpen}
            aria-haspopup="dialog"
            onClick={toggleSettings}
            className="inline-flex items-center justify-center text-body-sm text-on-surface-variant hover:text-primary transition-colors focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
          >
            Настройки
          </button>
        </nav>
      </div>
    </header>
  );
}
