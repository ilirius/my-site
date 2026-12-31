import { createElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { ICONS } from '../../atoms/icon';
import { ThemeSwitcher as ThemeSwitcherFromRoot } from '../../index';
import { ThemeSwitcher, type ThemeSwitcherProps } from './ThemeSwitcher';

// Корневой фасад `src/index.ts` реэкспортирует также quark шрифтов,
// который в Node-окружении Vitest тянет `next/font/local`.
vi.mock('next/font/local', () => ({
  default: () => ({ variable: '--font-mock', className: 'font-mock' }),
}));

const render = (props: ThemeSwitcherProps) =>
  renderToStaticMarkup(createElement(ThemeSwitcher, props));

const noop = () => undefined;

const allClassTokens = (markup: string) =>
  (markup.match(/class="([^"]*)"/g) ?? []).flatMap((attribute) =>
    attribute
      .slice('class="'.length, -1)
      .split(' ')
      .filter(Boolean),
  );

const collect = (
  node: ReactNode,
  type: string,
  out: ReactElement<Record<string, unknown>>[] = [],
) => {
  if (Array.isArray(node)) {
    for (const child of node) collect(child as ReactNode, type, out);
    return out;
  }
  if (!node || typeof node !== 'object') return out;

  const element = node as ReactElement<{ children?: ReactNode }>;
  if (element.type === type) {
    out.push(element as ReactElement<Record<string, unknown>>);
  }
  if (element.props?.children !== undefined) {
    collect(element.props.children, type, out);
  }
  return out;
};

describe('ThemeSwitcher', () => {
  it('рендерит три строки-кнопки с подписями из макета', () => {
    const markup = render({ value: 'dark', onChange: noop });

    expect(markup.match(/<button/g)).toHaveLength(3);
    expect(markup.match(/type="button"/g)).toHaveLength(3);
    expect(markup).toContain('>Темная</span>');
    expect(markup).toContain('>Светлая</span>');
    expect(markup).toContain('>Системная</span>');
    expect(markup.indexOf('Темная')).toBeLessThan(markup.indexOf('Светлая'));
    expect(markup.indexOf('Светлая')).toBeLessThan(markup.indexOf('Системная'));
  });

  it('использует иконки dark-mode / light-mode / brightness-auto', () => {
    const markup = render({ value: 'dark', onChange: noop });

    expect(markup).toContain(ICONS['dark-mode'].outlined);
    expect(markup).toContain(ICONS['light-mode'].outlined);
    expect(markup).toContain(ICONS['brightness-auto'].outlined);
  });

  it('выставляет aria-pressed только на активной строке', () => {
    const markup = render({ value: 'light', onChange: noop });

    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(markup.match(/aria-pressed="false"/g)).toHaveLength(2);
    expect(markup).toMatch(/aria-pressed="true"[^>]*>(?:(?!<\/button>).)*Светлая/s);
  });

  it('окрашивает активную строку и добавляет иконку check', () => {
    const markup = render({ value: 'system', onChange: noop });
    const activeRowClasses = (
      /aria-pressed="true" class="([^"]*)"/.exec(markup)?.[1] ?? ''
    ).split(' ');

    expect(activeRowClasses).toEqual(
      expect.arrayContaining([
        'w-full',
        'p-4',
        'rounded-xl',
        'flex',
        'items-center',
        'justify-between',
        'bg-primary/10',
        'border',
        'border-primary/20',
        'text-on-surface',
      ]),
    );
    expect(markup.match(new RegExp(ICONS.check.outlined, 'g'))).toHaveLength(1);
  });

  it('оставляет неактивные строки приглушёнными', () => {
    const markup = render({ value: 'dark', onChange: noop });
    const inactiveClasses = allClassTokens(markup);

    expect(inactiveClasses).toContain('text-on-surface-variant');
    expect(inactiveClasses).toContain('hover:bg-white/5');
    expect(inactiveClasses).toContain('text-body-lg');
  });

  it('вызывает onChange с выбранным режимом', () => {
    const onChange = vi.fn();
    const tree = ThemeSwitcher({
      value: 'dark',
      onChange,
    }) as unknown as ReactNode;
    const buttons = collect(tree, 'button');

    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      (button.props.onClick as () => void)();
    }

    expect(onChange.mock.calls).toEqual([['dark'], ['light'], ['system']]);
  });

  it('пробрасывает className на контейнер списка', () => {
    expect(allClassTokens(render({ value: 'dark', onChange: noop, className: 'w-full' }))).toContain(
      'w-full',
    );
  });

  it('доступен через корневой фасад пакета', () => {
    expect(ThemeSwitcherFromRoot).toBe(ThemeSwitcher);
    expect(
      renderToStaticMarkup(
        createElement(ThemeSwitcherFromRoot, { value: 'dark', onChange: noop }),
      ),
    ).toContain('Темная');
  });
});
