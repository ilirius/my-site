'use client';

import { Icon, NavItem, type IconName } from '@repo/ui';

import { useActiveSection, useSettingsSheet } from '@/src/shared/model/app-state';
import type { ActiveSection } from '@/src/shared/lib/schemas';

/**
 * Описание основного пункта нижней капсулы навигации.
 *
 * `label` — доступное имя пункта (`aria-label`), `section` связывает пункт с
 * активным разделом из `useActiveSection()`, `href` — единственный источник
 * адреса (локальных строк в разметке нет).
 */
interface BottomNavItem {
  readonly href: string;
  readonly label: string;
  readonly icon: IconName;
  readonly section: ActiveSection;
}

/**
 * Основные пункты нижней навигации в порядке спецификации (OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/navigation-shell/spec.md`
 * — «Единый набор пунктов навигации»): «Главная», «Проекты», «Обо мне».
 * Состав и подписи совпадают с десктопным доком, но объявлены локально в
 * этом виджете (кросс-импорт между слайсами слоя `widgets` запрещён).
 * Пункта «Назад» здесь нет — он относится только к десктопу и странице
 * проекта; четвёртый пункт — кнопка настроек — рендерится отдельно
 * (см. комментарий в разметке).
 *
 * Объявлены на уровне модуля, чтобы массив не пересоздавался на каждый
 * рендер.
 */
const BOTTOM_ITEMS: readonly BottomNavItem[] = [
  { href: '/', label: 'Главная', icon: 'home', section: 'home' },
  {
    href: '/#timeline-section',
    label: 'Проекты',
    icon: 'account-tree',
    section: 'projects',
  },
  { href: '/#about', label: 'Обо мне', icon: 'person', section: 'about' },
];

/**
 * `BottomNavBar` — плавающая стеклянная капсула навигации для мобильных
 * (design.md §7, §11.4; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/navigation-shell/spec.md`
 * — «Компонент BottomNavBar из мобильного макета», «Кнопка настроек»,
 * «Подсветка активной секции»; макет `.stitch/extracted/report-home.md` §4.2).
 *
 * Контракт:
 * - клиентский виджет (`'use client'`) без пропсов: читает активный раздел
 *   (`useActiveSection`) и видимость шторки настроек (`useSettingsSheet`) из
 *   `shared/model/app-state`;
 * - корень — `<nav aria-label="Мобильная навигация">` с `md:hidden`: на
 *   брейкпоинте `md` и выше капсула скрыта (там работает `VerticalDock`);
 * - активность пункта определяется сравнением `activeSection` с секцией
 *   пункта; `aria-current="page"`, фон `primary/20`, цвет `primary` и
 *   залитая иконка приходят из молекулы `NavItem` (`variant="bottom"`);
 * - кнопка настроек — локальный `<button type="button">`, потому что
 *   `NavItem` не пробрасывает `aria-expanded`/`aria-haspopup`; её классы
 *   повторяют неактивный `bottom`-вариант молекулы плюс focus-ring, тултипа
 *   в нижнем варианте нет. Расширение `NavItem` этими ARIA-атрибутами —
 *   кандидат на будущее в `packages/ui`;
 * - `next/link`, локальные URL помимо `BOTTOM_ITEMS`, `data-testid`,
 *   собственные эффекты/состояние и `useMemo` в виджете отсутствуют.
 */
export function BottomNavBar() {
  const { activeSection } = useActiveSection();
  const { isSettingsOpen, toggleSettings } = useSettingsSheet();

  return (
    <nav
      aria-label="Мобильная навигация"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[400px] h-16 bg-surface/60 backdrop-blur-xl rounded-full border border-white/10 shadow-glow-cyan flex items-center justify-around z-40 px-2 md:hidden"
    >
      {BOTTOM_ITEMS.map(({ href, label, icon, section }) => (
        <NavItem
          key={href}
          variant="bottom"
          icon={icon}
          label={label}
          href={href}
          active={activeSection === section}
        />
      ))}

      {/*
        Кнопка настроек рендерится локально: `NavItem` не пробрасывает
        `aria-expanded`/`aria-haspopup`, а шторка настроек требует
        `aria-expanded="true"` на триггере. Классы повторяют неактивный
        `bottom`-вариант молекулы; расширение `NavItem` — кандидат на будущее
        в `packages/ui`.
      */}
      <button
        type="button"
        aria-label="Настройки"
        aria-expanded={isSettingsOpen}
        aria-haspopup="dialog"
        onClick={toggleSettings}
        className="inline-flex items-center justify-center p-2 rounded-full text-on-surface-variant hover:bg-white/5 transition-colors focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
      >
        <Icon name="settings" />
      </button>
    </nav>
  );
}
