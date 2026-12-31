import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { MetricCard as MetricCardFromRoot } from '../../index';
import { MetricCard, type MetricCardProps } from './MetricCard';

// Корневой фасад `src/index.ts` реэкспортирует также quark шрифтов,
// который в Node-окружении Vitest тянет `next/font/local`.
vi.mock('next/font/local', () => ({
  default: () => ({ variable: '--font-mock', className: 'font-mock' }),
}));

const render = (props: MetricCardProps) =>
  renderToStaticMarkup(createElement(MetricCard, props));

const classAttributes = (markup: string) =>
  (markup.match(/class="([^"]*)"/g) ?? []).map((attribute) =>
    attribute.slice('class="'.length, -1),
  );

const classesOf = (markup: string) =>
  (/class="([^"]*)"/.exec(markup)?.[1] ?? '').split(' ').filter(Boolean);

describe('MetricCard', () => {
  it('рендерит стеклянную панель с левой акцентной рамкой', () => {
    const classes = classesOf(render({ value: '400%', label: 'Прирост' }));

    expect(classes).toEqual(
      expect.arrayContaining([
        'glass-panel',
        'rounded-xl',
        'p-6',
        'border-l-2',
        'border-l-primary',
        'flex',
        'flex-col',
        'gap-2',
      ]),
    );
  });

  it('выводит значение адаптивным display-размером и подпись label-caps', () => {
    const markup = render({ value: '12ms', label: 'Задержка отклика' });
    const attributes = classAttributes(markup);

    expect(markup).toContain('>12ms<');
    expect(markup).toContain('>Задержка отклика<');
    expect(attributes).toContain(
      'text-display-lg-mobile md:text-display-lg text-on-surface',
    );
    expect(attributes).toContain('text-label-caps text-on-surface-variant');
  });

  it('пробрасывает className как escape-hatch', () => {
    expect(
      classesOf(render({ value: '400%', label: 'Прирост', className: 'w-full' })),
    ).toContain('w-full');
  });

  it('доступен через корневой фасад пакета', () => {
    expect(MetricCardFromRoot).toBe(MetricCard);
    expect(
      renderToStaticMarkup(
        createElement(MetricCardFromRoot, { value: '400%', label: 'Прирост' }),
      ),
    ).toContain('glass-panel');
  });
});
