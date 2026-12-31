import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { TimelineDot as TimelineDotFromRoot } from '../../index';
import { TimelineDot } from './TimelineDot';

// Корневой фасад `src/index.ts` реэкспортирует также quark шрифтов,
// который в Node-окружении Vitest тянет `next/font/local`.
vi.mock('next/font/local', () => ({
  default: () => ({ variable: '--font-mock', className: 'font-mock' }),
}));

const render = (props: Parameters<typeof TimelineDot>[0]) =>
  renderToStaticMarkup(createElement(TimelineDot, props));

const classesOf = (markup: string) =>
  (/class="([^"]*)"/.exec(markup)?.[1] ?? '').split(' ').filter(Boolean);

describe('TimelineDot', () => {
  it('рендерит точку ленты опыта с базовой геометрией', () => {
    const classes = classesOf(render({}));

    expect(classes).toContain('timeline-dot');
    expect(classes).toContain('size-2');
    expect(classes).toContain('rounded-full');
    expect(classes).toContain('bg-white/20');
    expect(classes).toContain('border');
    expect(classes).toContain('border-white/40');
  });

  it('по умолчанию не активна', () => {
    expect(classesOf(render({}))).not.toContain('active');
    expect(classesOf(render({ active: false }))).not.toContain('active');
  });

  it('переключает класс active', () => {
    const classes = classesOf(render({ active: true }));

    expect(classes).toContain('active');
    expect(classes).toContain('timeline-dot');
  });

  it('декоративна и скрыта от скринридеров', () => {
    const markup = render({ active: true });

    expect(markup).toContain('aria-hidden="true"');
    expect(markup).not.toMatch(/tabindex/i);
    expect(markup).not.toMatch(/onclick/i);
  });

  it('пробрасывает className', () => {
    expect(classesOf(render({ className: 'absolute left-0' }))).toEqual(
      expect.arrayContaining(['absolute', 'left-0']),
    );
  });

  it('доступен через корневой фасад пакета', () => {
    expect(TimelineDotFromRoot).toBe(TimelineDot);
    expect(
      renderToStaticMarkup(createElement(TimelineDotFromRoot, { active: true })),
    ).toContain('active');
  });
});
