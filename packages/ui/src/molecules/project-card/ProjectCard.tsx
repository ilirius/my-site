import type { ReactNode } from 'react';

import { TagItem } from '../tag-item';

export interface ProjectCardProps {
  /** Заголовок проекта (`text-title-md`). */
  title: string;
  /** Краткое описание (`text-body-sm text-on-surface-variant`). */
  summary: string;
  /** Теги технологий: рендерятся группой `TagItem variant="accent"`. */
  tags: string[];
  /** Ссылка на страницу проекта, например `/projects/data-architecture`. */
  href: string;
  /**
   * Выделенная карточка: `bg-surface-container-lowest`, левая акцентная
   * рамка и градиентная полоса `w-1 bg-gradient-to-b from-primary/50
   * to-transparent`.
   */
  highlighted?: boolean;
  /**
   * Слот медиа (изображение передаёт `apps/web`; `packages/ui` не импортирует
   * `next/image`). Оборачивается в `w-full md:w-1/3 h-32 rounded-lg
   * overflow-hidden border border-white/10 relative`, контент переключается
   * на раскладку в две колонки.
   */
  media?: ReactNode;
  /** Escape-hatch для внешних отступов/сетки. */
  className?: string;
}

/**
 * Молекула `ProjectCard` — карточка проекта в ленте опыта.
 *
 * Контракт:
 * - корень `<article>` с `group glass-panel spotlight-card scroll-collapse-card
 *   p-card-padding rounded-xl mb-8` и внутренним слоем `content-relative`;
 * - `highlighted` добавляет `bg-surface-container-lowest border-l-2
 *   border-l-primary` и градиентную полосу слева;
 * - заголовок `text-title-md` содержит единственную ссылку на `/projects/<slug>`
 *   (обычный `<a>`, без `next/link` — пакет не зависит от Next-роутера);
 * - описание `text-body-sm text-on-surface-variant`, теги — группа
 *   `TagItem variant="accent"` в `flex flex-wrap gap-2`;
 * - `group` на корне включает hover-отклик тегов (`group-hover:*`);
 * - stateless серверный компонент без `'use client'`.
 */
export function ProjectCard({
  title,
  summary,
  tags,
  href,
  highlighted = false,
  media,
  className,
}: ProjectCardProps) {
  const rootClasses = [
    'group glass-panel spotlight-card scroll-collapse-card p-card-padding rounded-xl mb-8',
    highlighted
      ? 'bg-surface-container-lowest border-l-2 border-l-primary'
      : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const layoutClasses = media
    ? 'flex flex-col md:flex-row gap-6 items-start'
    : 'flex flex-col gap-4';

  return (
    <article className={rootClasses}>
      {highlighted ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary/50 to-transparent"
        />
      ) : null}
      <div className="content-relative">
        <div className={layoutClasses}>
          {media ? (
            <div className="w-full md:w-1/3 h-32 rounded-lg overflow-hidden border border-white/10 relative shrink-0">
              {media}
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <h3 className="text-title-md">
              <a
                href={href}
                className="rounded transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
              >
                {title}
              </a>
            </h3>
            <p className="text-body-sm text-on-surface-variant">{summary}</p>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <TagItem key={tag} text={tag} variant="accent" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
