import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { TagItem as TagItemFromRoot } from '../../index';
import { TagItem } from './TagItem';

// Корневой фасад `src/index.ts` реэкспортирует также quark шрифтов,
// который в Node-окружении Vitest тянет `next/font/local`.
vi.mock('next/font/local', () => ({
  default: () => ({ variable: '--font-mock', className: 'font-mock' }),
}));

const render = (props: Parameters<typeof TagItem>[0]) =>
  renderToStaticMarkup(createElement(TagItem, props));

const countPills = (markup: string) => markup.split('<span').length - 1;

const classesOf = (markup: string) =>
  (/class="([^"]*)"/.exec(markup)?.[1] ?? '').split(' ').filter(Boolean);

describe('TagItem', () => {
  it('рендерит текст единственным элементом-пилюлей', () => {
    const markup = render({ text: 'KUBERNETES' });

    expect(countPills(markup)).toBe(1);
    expect(markup).toContain('>KUBERNETES</span>');
  });

  it('по умолчанию применяет акцентный вариант с геометрией Kinetic', () => {
    const classes = classesOf(render({ text: 'React' }));

    expect(classes).toEqual(
      expect.arrayContaining([
        'rounded',
        'px-3',
        'py-1',
        'text-label-caps',
        'border',
        'bg-primary/10',
        'border-primary/20',
        'text-primary',
      ]),
    );
    expect(classes).not.toContain('rounded-full');
  });

  it('переключает акцентную пару при смене тона', () => {
    const secondary = classesOf(render({ text: 'Kafka', tone: 'secondary' }));
    const tertiary = classesOf(render({ text: 'Redis', tone: 'tertiary' }));

    expect(secondary).toEqual(
      expect.arrayContaining([
        'bg-secondary/10',
        'border-secondary/20',
        'text-secondary',
      ]),
    );
    expect(secondary).not.toContain('bg-primary/10');

    expect(tertiary).toEqual(
      expect.arrayContaining([
        'bg-tertiary/10',
        'border-tertiary/20',
        'text-tertiary',
      ]),
    );
    expect(tertiary).not.toContain('bg-primary/10');

    for (const classes of [secondary, tertiary]) {
      expect(classes).toEqual(
        expect.arrayContaining(['rounded', 'px-3', 'py-1', 'text-label-caps']),
      );
    }
  });

  it('поддерживает нейтральный вариант для страницы проекта', () => {
    const classes = classesOf(render({ text: 'KUBERNETES', variant: 'neutral' }));

    expect(classes).toEqual(
      expect.arrayContaining([
        'rounded',
        'px-3',
        'py-1',
        'text-label-caps',
        'bg-surface-container-lowest',
        'border',
        'border-white/10',
        'text-on-surface',
        'hover:border-primary/50',
        'transition-colors',
      ]),
    );
    // акцентная окраска и hover-отклик карточки в нейтральном варианте не применяются
    expect(classes).not.toContain('bg-primary/10');
    expect(classes).not.toContain('border-primary/20');
    expect(classes).not.toContain('group-hover:brightness-110');
    expect(classes).not.toContain('rounded-full');
  });

  it('игнорирует tone в нейтральном варианте', () => {
    const tone = classesOf(render({ text: 'GO', variant: 'neutral', tone: 'tertiary' }));

    expect(tone).toContain('text-on-surface');
    expect(tone).not.toContain('text-tertiary');
    expect(tone).not.toContain('bg-tertiary/10');
  });

  it('не является интерактивным: без tabindex, интерактивных ролей и обработчиков', () => {
    const markup = render({ text: 'Node.js' });

    expect(markup).not.toMatch(/tabindex/i);
    expect(markup).not.toMatch(/role=/i);
    expect(markup).not.toMatch(/onclick/i);
    expect(markup).not.toMatch(/aria-/i);
  });

  it('не бросает исключение на пустом и пробельном тексте', () => {
    const empty = render({ text: '' });
    const spaces = render({ text: '   ' });

    expect(countPills(empty)).toBe(1);
    expect(countPills(spaces)).toBe(1);
    expect(empty).toContain('></span>');
    expect(spaces).toContain('>   </span>');
  });

  it('поддерживает hover родительской карточки через group-hover', () => {
    const classes = classesOf(render({ text: 'Next.js' }));

    expect(classes).toEqual(
      expect.arrayContaining([
        'group-hover:-translate-y-px',
        'group-hover:brightness-110',
        'transition-transform',
      ]),
    );
  });

  it('пробрасывает className как escape-hatch', () => {
    expect(classesOf(render({ text: 'Vitest', className: 'mt-2' }))).toContain(
      'mt-2',
    );
  });

  it('доступен через корневой фасад пакета', () => {
    expect(TagItemFromRoot).toBe(TagItem);
    expect(
      renderToStaticMarkup(
        createElement(TagItemFromRoot, { text: 'Zod', variant: 'neutral' }),
      ),
    ).toContain('>Zod</span>');
  });
});
