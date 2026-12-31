import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { ProjectCard as ProjectCardFromRoot } from '../../index';
import { ProjectCard, type ProjectCardProps } from './ProjectCard';

// Корневой фасад `src/index.ts` реэкспортирует также quark шрифтов,
// который в Node-окружении Vitest тянет `next/font/local`.
vi.mock('next/font/local', () => ({
  default: () => ({ variable: '--font-mock', className: 'font-mock' }),
}));

const baseProps: ProjectCardProps = {
  title: 'Миграция на Go-сервисы',
  summary: 'Разбиение монолита на сервисы с нулевым простоем.',
  tags: ['KUBERNETES', 'GO', 'gRPC'],
  href: '/projects/microservices-migration',
};

const render = (props: Partial<ProjectCardProps> = {}) =>
  renderToStaticMarkup(createElement(ProjectCard, { ...baseProps, ...props }));

const classesOf = (markup: string) =>
  (/class="([^"]*)"/.exec(markup)?.[1] ?? '').split(' ').filter(Boolean);

const allClassTokens = (markup: string) =>
  (markup.match(/class="([^"]*)"/g) ?? []).flatMap((attribute) =>
    attribute
      .slice('class="'.length, -1)
      .split(' ')
      .filter(Boolean),
  );

describe('ProjectCard', () => {
  it('рендерит корневой article с эффектами карточки', () => {
    const markup = render();
    const classes = classesOf(markup);

    expect(markup.startsWith('<article')).toBe(true);
    expect(markup).toContain('class="content-relative"');
    expect(classes).toEqual(
      expect.arrayContaining([
        'group',
        'glass-panel',
        'spotlight-card',
        'scroll-collapse-card',
        'p-card-padding',
        'rounded-xl',
        'mb-8',
      ]),
    );
  });

  it('выводит заголовок, описание и ссылку на проект', () => {
    const markup = render();

    expect(markup).toMatch(/<h3[^>]*text-title-md[^>]*>/);
    expect(markup).toContain('Go-сервисы');
    expect(markup).toContain('href="/projects/microservices-migration"');
    expect(markup).toContain(
      'Разбиение монолита на сервисы с нулевым простоем.',
    );
    expect(allClassTokens(markup)).toEqual(
      expect.arrayContaining(['text-body-sm', 'text-on-surface-variant']),
    );
  });

  it('рендерит группу акцентных тегов', () => {
    const markup = render();
    const tokens = allClassTokens(markup);

    expect(markup).toContain('>KUBERNETES</span>');
    expect(markup).toContain('>GO</span>');
    expect(markup).toContain('>gRPC</span>');
    expect(tokens).toEqual(
      expect.arrayContaining(['flex', 'flex-wrap', 'gap-2', 'text-label-caps']),
    );
    expect(tokens).toContain('bg-primary/10');
  });

  it('по умолчанию не выделена и не содержит медиа-слота', () => {
    const markup = render();

    expect(classesOf(markup)).not.toContain('bg-surface-container-lowest');
    expect(classesOf(markup)).not.toContain('border-l-primary');
    expect(markup).not.toContain('bg-gradient-to-b');
    expect(markup).not.toContain('md:w-1/3');
    expect(markup).not.toContain('md:flex-row');
  });

  it('highlighted добавляет левую рамку и градиентную полосу', () => {
    const markup = render({ highlighted: true });

    expect(classesOf(markup)).toEqual(
      expect.arrayContaining([
        'bg-surface-container-lowest',
        'border-l-2',
        'border-l-primary',
      ]),
    );
    expect(allClassTokens(markup)).toEqual(
      expect.arrayContaining([
        'w-1',
        'bg-gradient-to-b',
        'from-primary/50',
        'to-transparent',
      ]),
    );
  });

  it('слот media включает раскладку в две колонки и обёртку изображения', () => {
    const markup = render({
      media: createElement('img', { src: '/images/ml-architecture.jpg', alt: '' }),
    });
    const tokens = allClassTokens(markup);

    expect(tokens).toEqual(
      expect.arrayContaining([
        'flex',
        'flex-col',
        'md:flex-row',
        'gap-6',
        'items-start',
        'w-full',
        'md:w-1/3',
        'h-32',
        'rounded-lg',
        'overflow-hidden',
        'border',
        'border-white/10',
        'relative',
      ]),
    );
    expect(markup).toContain('src="/images/ml-architecture.jpg"');
  });

  it('пробрасывает className как escape-hatch', () => {
    expect(classesOf(render({ className: 'last:mb-0' }))).toContain(
      'last:mb-0',
    );
  });

  it('доступен через корневой фасад пакета', () => {
    expect(ProjectCardFromRoot).toBe(ProjectCard);
    expect(
      renderToStaticMarkup(createElement(ProjectCardFromRoot, baseProps)),
    ).toContain('spotlight-card');
  });
});
