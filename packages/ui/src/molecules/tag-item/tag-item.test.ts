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

describe('TagItem', () => {
  it('рендерит текст единственным элементом-пилюлей', () => {
    const markup = render({ text: 'TypeScript' });

    expect(countPills(markup)).toBe(1);
    expect(markup).toContain('>TypeScript</span>');
  });

  it('по умолчанию применяет primary-акцент: full-pill, фон 10%, без рамки', () => {
    const markup = render({ text: 'React' });

    expect(markup).toContain('rounded-full');
    expect(markup).toContain('bg-primary/10');
    expect(markup).toContain('text-primary');
    expect(markup).not.toContain('border');
  });

  it('переключает акцентную пару при смене тона', () => {
    const primary = render({ text: 'React' });
    const secondary = render({ text: 'React', tone: 'secondary' });
    const tertiary = render({ text: 'React', tone: 'tertiary' });

    expect(secondary).toContain('bg-secondary/10');
    expect(secondary).toContain('text-secondary');
    expect(secondary).not.toContain('bg-primary/10');

    expect(tertiary).toContain('bg-tertiary/10');
    expect(tertiary).toContain('text-tertiary');
    expect(tertiary).not.toContain('bg-primary/10');

    // форма и отсутствие рамки сохраняются для всех тонов
    for (const markup of [primary, secondary, tertiary]) {
      expect(markup).toContain('rounded-full');
      expect(markup).not.toContain('border');
    }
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
    const markup = render({ text: 'Next.js' });

    expect(markup).toContain('group-hover:-translate-y-px');
    expect(markup).toContain('group-hover:brightness-110');
    expect(markup).toContain('transition-transform');
  });

  it('пробрасывает className как escape-hatch', () => {
    const markup = render({ text: 'Vitest', className: 'mt-2' });

    expect(markup).toContain('mt-2');
  });

  it('доступен через корневой фасад пакета', () => {
    expect(TagItemFromRoot).toBe(TagItem);
    expect(
      renderToStaticMarkup(createElement(TagItemFromRoot, { text: 'Zod' })),
    ).toContain('>Zod</span>');
  });
});
