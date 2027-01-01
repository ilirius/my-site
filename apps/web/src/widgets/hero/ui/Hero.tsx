import Image from 'next/image';

import { SpotlightCard } from '@repo/ui';

import { profile } from '@/src/entities/profile';

/**
 * Декоративное вращающееся кольцо вокруг аватара: `circle` + `polygon` из
 * макета `.stitch/extracted/report-home.md` (§3.1, §3.2).
 *
 * Разметка статична, поэтому вынесена на уровень модуля и не пересоздаётся
 * на каждый рендер. Вращение задаёт токен `animate-ring-spin`
 * (`ring-spin 20s linear infinite`, `packages/config-tailwind/tailwind.css`) —
 * inline-`animationDuration` из макета не используется.
 */
const HERO_RING = (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 100 100"
    className="h-full w-full animate-ring-spin"
  >
    <circle
      cx="50"
      cy="50"
      r="40"
      fill="none"
      stroke="rgba(142,213,255,0.2)"
      strokeWidth={1}
      strokeDasharray="4 8"
    />
    <polygon
      points="50,10 90,80 10,80"
      fill="none"
      stroke="rgba(142,213,255,0.1)"
      strokeWidth={0.5}
      transform="rotate(45 50 50)"
    />
  </svg>
);

/**
 * Hero-секция главной страницы (design.md §7; OpenSpec
 * `openspec/changes/adopt-kinetic-portfolio-layout/specs/pages-and-routing/spec.md`
 * — «Секция «Главная» (Hero)»).
 *
 * Контракт:
 * - серверный компонент без `'use client'`, хуков и состояния;
 * - корень — `<section>` без обёртки `<main>` и без верхних отступов: их
 *   задаёт страница. Снизу `mb-16` на mobile и `mb-section-gap` (120px)
 *   начиная с `md`;
 * - аватар `profile.avatar` — 128px на mobile и 192px с `md`, `priority`
 *   снимает ленивую загрузку, так как это LCP-изображение;
 * - декоративное SVG-кольцо (`inset-[-20%]`, `opacity-50`) вращается
 *   токеном `animate-ring-spin` (20s linear infinite);
 * - `h1` — `profile.role` в ступени `text-display-lg-mobile` →
 *   `md:text-display-lg`;
 * - описание `profile.heroDescription` рендерится в `SpotlightCard` из
 *   `@repo/ui`: классы `glass-panel spotlight-card rounded-xl`,
 *   `p-card-padding` и `content-relative` добавляет сам атом, дублировать их
 *   не нужно;
 * - все пользовательские тексты приходят из `entities/profile`, локальных
 *   строк и ссылок (`next/link`) в секции нет.
 */
export function Hero() {
  return (
    <section className="mb-16 flex flex-col items-center justify-center text-center md:mb-section-gap">
      <div className="relative mb-6 h-32 w-32 md:mb-8 md:h-48 md:w-48">
        <div className="relative z-10 h-full w-full overflow-hidden rounded-full border-2 border-white/10">
          <Image
            src={profile.avatar.src}
            alt={profile.avatar.alt}
            width={192}
            height={192}
            priority
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-[-20%] z-0 opacity-50">
          {HERO_RING}
        </div>
      </div>

      <h1 className="mb-4 text-display-lg-mobile text-on-surface md:mb-6 md:text-display-lg">
        {profile.role}
      </h1>

      <SpotlightCard className="w-full max-w-2xl text-center">
        <p className="text-body-lg text-on-surface">{profile.heroDescription}</p>
      </SpotlightCard>
    </section>
  );
}
