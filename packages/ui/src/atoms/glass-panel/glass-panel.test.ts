import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { GlassPanel as GlassPanelFromRoot } from '../../index';
import { GlassPanel } from './GlassPanel';

// Корневой фасад `src/index.ts` реэкспортирует также quark шрифтов,
// который в Node-окружении Vitest тянет `next/font/local`.
vi.mock('next/font/local', () => ({
  default: () => ({ variable: '--font-mock', className: 'font-mock' }),
}));

const render = (props: Parameters<typeof GlassPanel>[0]) =>
  renderToStaticMarkup(createElement(GlassPanel, props, props.children));

const classesOf = (markup: string) =>
  (/class="([^"]*)"/.exec(markup)?.[1] ?? '').split(' ').filter(Boolean);

describe('GlassPanel', () => {
  it('рендерит стеклянную панель с адаптивным отступом карточки', () => {
    const markup = render({ children: 'Контент' });

    expect(markup).toContain('<div');
    expect(markup).toContain('glass-panel');
    expect(markup).toContain('rounded-xl');
    expect(markup).toContain('p-card-padding');
    expect(markup).toContain('Контент');
  });

  it('по умолчанию не включает эффект glow-border', () => {
    expect(classesOf(render({}))).not.toContain('glow-border');
  });

  it('отключает внутренние отступы при padding="none"', () => {
    const classes = classesOf(render({ padding: 'none' }));

    expect(classes).not.toContain('p-card-padding');
    expect(classes).toContain('glass-panel');
  });

  it('добавляет glow-border при hoverGlow', () => {
    expect(classesOf(render({ hoverGlow: true }))).toContain('glow-border');
  });

  it('меняет семантический тег через as', () => {
    for (const tag of ['section', 'article', 'header', 'footer'] as const) {
      const markup = render({ as: tag });

      expect(markup.startsWith(`<${tag}`), tag).toBe(true);
      expect(markup.endsWith(`</${tag}>`), tag).toBe(true);
    }
  });

  it('пробрасывает className и прочие атрибуты div', () => {
    const markup = render({ className: 'mt-8', id: 'about' });

    expect(classesOf(markup)).toContain('mt-8');
    expect(markup).toContain('id="about"');
  });

  it('доступен через корневой фасад пакета', () => {
    expect(GlassPanelFromRoot).toBe(GlassPanel);
    expect(
      renderToStaticMarkup(createElement(GlassPanelFromRoot, {}, 'Текст')),
    ).toContain('glass-panel');
  });
});
