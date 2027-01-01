import type { IconName } from '@repo/ui';
import { Icon } from '@repo/ui';

import { profile } from '@/src/entities/profile';

/**
 * Описание контактной ссылки футера.
 *
 * `label` — одновременно видимая подпись на десктопе и `aria-label`
 * иконочной ссылки на мобильном, поэтому строки объявлены один раз на
 * уровне модуля и не дублируются в разметке.
 */
interface FooterLink {
  readonly href: string;
  readonly label: 'Telegram' | 'GitHub' | 'Mail';
  readonly icon: IconName;
  readonly external: boolean;
}

/**
 * Три контактные ссылки в порядке макета: Telegram, GitHub, Mail
 * (`.stitch/extracted/report-home.md` §3.3). URL берутся только из
 * `profile.socials` — локальных адресов в разметке нет.
 */
const FOOTER_LINKS: readonly FooterLink[] = [
  {
    href: profile.socials.telegram,
    label: 'Telegram',
    icon: 'telegram',
    external: true,
  },
  {
    href: profile.socials.github,
    label: 'GitHub',
    icon: 'github',
    external: true,
  },
  {
    href: profile.socials.mail,
    label: 'Mail',
    icon: 'mail',
    external: false,
  },
];

/**
 * Футер главной страницы: копирайт «© 2024 {profile.name}» и три контактные
 * ссылки (design.md §7, §8; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/pages-and-routing/spec.md`
 * — «Футер с контактными ссылками»).
 *
 * Контракт:
 * - серверный компонент без `'use client'`, хуков и состояния;
 * - корень — `<footer>` с `relative z-10` и верхней границей `border-white/5`;
 *   на mobile нижний отступ `pb-[100px]` оставляет место под плавающую
 *   навигацию, с `md` он уменьшается до `pb-10`;
 * - копирайт «© 2024 {profile.name}»: год — литерал из спецификации, имя
 *   приходит из `entities/profile`; на mobile центрирован и приглушён
 *   (`text-on-surface-variant`), с `md` — `text-on-surface`;
 * - на mobile ссылки рендерятся иконочными (`md:hidden`) с `aria-label`
 *   «Telegram», «GitHub», «Mail»; сама иконка декоративна (`label` у `Icon`
 *   не задан → `aria-hidden`), смысл несёт `aria-label` ссылки;
 * - на десктопе (`hidden md:flex`) те же ссылки выводятся текстовыми
 *   подписями того же порядка;
 * - внешние ссылки (Telegram, GitHub) получают `target="_blank"` и
 *   `rel="noopener noreferrer"`, `mailto:` — без них;
 * - `next/link`, локальные строки и `data-testid` в футере отсутствуют.
 */
export function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-white/5 bg-surface-dim py-8 pb-[100px] text-center md:py-10 md:pb-10 md:text-left">
      <div className="mx-auto flex max-w-container-max flex-col items-center justify-between gap-6 px-gutter md:flex-row md:gap-0 md:pr-[100px]">
        <span className="text-label-caps text-on-surface-variant md:mb-0 md:text-on-surface">
          © 2024 {profile.name}
        </span>

        <div className="flex justify-center gap-6 md:hidden">
          {FOOTER_LINKS.map(({ href, label, icon, external }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="text-on-surface-variant opacity-80 transition-colors hover:text-primary hover:opacity-100"
            >
              <Icon name={icon} size="md" />
            </a>
          ))}
        </div>

        <div className="hidden gap-6 md:flex">
          {FOOTER_LINKS.map(({ href, label, external }) => (
            <a
              key={label}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="text-body-sm text-on-surface-variant opacity-80 transition-opacity hover:text-primary hover:opacity-100"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
