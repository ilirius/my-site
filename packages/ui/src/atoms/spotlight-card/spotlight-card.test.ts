import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { SpotlightCard as SpotlightCardFromRoot } from '../../index';
import { SpotlightCard } from './SpotlightCard';

// Корневой фасад `src/index.ts` реэкспортирует также quark шрифтов,
// который в Node-окружении Vitest тянет `next/font/local`.
vi.mock('next/font/local', () => ({
  default: () => ({ variable: '--font-mock', className: 'font-mock' }),
}));

const render = (props: Parameters<typeof SpotlightCard>[0]) =>
  renderToStaticMarkup(
    createElement(SpotlightCard, props, props.children ?? 'Контент'),
  );

const classesOf = (markup: string) =>
  (/class="([^"]*)"/.exec(markup)?.[1] ?? '').split(' ').filter(Boolean);

describe('SpotlightCard', () => {
  it('рендерит корень spotlight-card со стеклянной панелью', () => {
    const markup = render({});

    expect(markup).toContain('<div');
    expect(markup).toContain('glass-panel');
    expect(markup).toContain('spotlight-card');
    expect(markup).toContain('rounded-xl');
    expect(markup).toContain('p-card-padding');
  });

  it('оборачивает контент во внутренний слой content-relative', () => {
    const markup = render({ children: 'Описание' });

    expect(markup).toContain('class="content-relative"');
    expect(markup).toContain('>Описание</div>');
  });

  it('отключает отступы при padding="none"', () => {
    expect(classesOf(render({ padding: 'none' }))).not.toContain(
      'p-card-padding',
    );
  });

  it('рендерится как article при as="article"', () => {
    const markup = render({ as: 'article' });

    expect(markup.startsWith('<article')).toBe(true);
    expect(markup.endsWith('</article>')).toBe(true);
  });

  it('пробрасывает className и не теряет эффекты', () => {
    const classes = classesOf(render({ className: 'mb-8' }));

    expect(classes).toContain('mb-8');
    expect(classes).toContain('spotlight-card');
  });

  it('доступен через корневой фасад пакета', () => {
    expect(SpotlightCardFromRoot).toBe(SpotlightCard);
    expect(
      renderToStaticMarkup(createElement(SpotlightCardFromRoot, {}, 'Текст')),
    ).toContain('spotlight-card');
  });
});
