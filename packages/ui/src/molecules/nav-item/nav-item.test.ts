import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { ICONS } from '../../atoms/icon';
import { NavItem as NavItemFromRoot } from '../../index';
import { NavItem, type NavItemProps } from './NavItem';

// Корневой фасад `src/index.ts` реэкспортирует также quark шрифтов,
// который в Node-окружении Vitest тянет `next/font/local`.
vi.mock('next/font/local', () => ({
  default: () => ({ variable: '--font-mock', className: 'font-mock' }),
}));

const render = (props: NavItemProps) =>
  renderToStaticMarkup(createElement(NavItem, props));

const classesOf = (markup: string) =>
  (/class="([^"]*)"/.exec(markup)?.[1] ?? '').split(' ').filter(Boolean);

const allClassTokens = (markup: string) =>
  (markup.match(/class="([^"]*)"/g) ?? []).flatMap((attribute) =>
    attribute
      .slice('class="'.length, -1)
      .split(' ')
      .filter(Boolean),
  );

describe('NavItem', () => {
  it('рендерит <button type="button">, когда href не задан', () => {
    const markup = render({ icon: 'settings', label: 'Настройки', variant: 'dock' });

    expect(markup.startsWith('<button')).toBe(true);
    expect(markup).toContain('type="button"');
    expect(markup).not.toContain('<a ');
  });

  it('рендерит <a href>, когда передан href', () => {
    const markup = render({
      icon: 'home',
      label: 'Главная',
      variant: 'header',
      href: '/',
    });

    expect(markup.startsWith('<a ')).toBe(true);
    expect(markup).toContain('href="/"');
    expect(markup).not.toContain('<button');
  });

  it('всегда выставляет aria-label и aria-current="page" у активного пункта', () => {
    const active = render({
      icon: 'home',
      label: 'Главная',
      variant: 'dock',
      href: '/',
      active: true,
    });
    const inactive = render({
      icon: 'person',
      label: 'Обо мне',
      variant: 'dock',
      href: '/#about',
    });

    expect(active).toContain('aria-label="Главная"');
    expect(active).toContain('aria-current="page"');
    expect(inactive).toContain('aria-label="Обо мне"');
    expect(inactive).not.toContain('aria-current');
  });

  it('вариант dock: активный пункт подсвечен и пульсирует', () => {
    const active = classesOf(
      render({
        icon: 'home',
        label: 'Главная',
        variant: 'dock',
        href: '/',
        active: true,
      }),
    );
    const inactive = classesOf(
      render({ icon: 'home', label: 'Главная', variant: 'dock', href: '/' }),
    );

    expect(active).toEqual(
      expect.arrayContaining([
        'p-3',
        'rounded-full',
        'border',
        'border-transparent',
        'bg-primary/20',
        'text-primary',
        'scale-110',
        'animate-pulse-subtle',
      ]),
    );
    expect(inactive).toEqual(
      expect.arrayContaining([
        'text-on-surface-variant',
        'hover:border-primary/30',
        'hover:scale-105',
        'transition-transform',
      ]),
    );
    expect(inactive).not.toContain('bg-primary/20');
    expect(inactive).not.toContain('animate-pulse-subtle');
  });

  it('вариант bottom: активный пункт bg-primary/20 text-primary без pulse', () => {
    const active = classesOf(
      render({ icon: 'account-tree', label: 'Проекты', variant: 'bottom', active: true }),
    );
    const inactive = classesOf(
      render({ icon: 'account-tree', label: 'Проекты', variant: 'bottom' }),
    );

    expect(active).toEqual(
      expect.arrayContaining(['p-2', 'rounded-full', 'bg-primary/20', 'text-primary']),
    );
    expect(active).not.toContain('animate-pulse-subtle');
    expect(inactive).toEqual(
      expect.arrayContaining(['text-on-surface-variant', 'hover:bg-white/5']),
    );
  });

  it('вариант header: текстовый пункт без иконки', () => {
    const active = render({
      icon: 'arrow-back',
      label: 'Проекты',
      variant: 'header',
      href: '/#timeline-section',
      active: true,
    });
    const inactive = render({
      icon: 'arrow-back',
      label: 'Назад',
      variant: 'header',
      href: '/#timeline-section',
    });

    expect(classesOf(active)).toEqual(
      expect.arrayContaining(['text-body-sm', 'text-primary', 'font-bold']),
    );
    expect(classesOf(inactive)).toEqual(
      expect.arrayContaining([
        'text-body-sm',
        'text-on-surface-variant',
        'hover:text-primary',
        'transition-colors',
      ]),
    );
    expect(active).toContain('>Проекты</span>');
    expect(active).not.toContain('<svg');
  });

  it('активный пункт получает залитую иконку (filled)', () => {
    const active = render({
      icon: 'home',
      label: 'Главная',
      variant: 'dock',
      active: true,
    });
    const inactive = render({ icon: 'home', label: 'Главная', variant: 'dock' });

    expect(active).toContain(ICONS.home.filled);
    expect(active).not.toContain(ICONS.home.outlined);
    expect(inactive).toContain(ICONS.home.outlined);
  });

  it('tooltip добавляет подпись слева через group-hover', () => {
    const markup = render({
      icon: 'person',
      label: 'Обо мне',
      variant: 'dock',
      href: '/#about',
      tooltip: true,
    });
    const tokens = allClassTokens(markup);

    expect(classesOf(markup)).toEqual(expect.arrayContaining(['group', 'relative']));
    expect(tokens).toEqual(
      expect.arrayContaining(['text-label-caps', 'opacity-0', 'group-hover:opacity-100']),
    );
    expect(markup).toContain('>Обо мне</span>');
  });

  it('без tooltip не рендерит подсказку', () => {
    const markup = render({ icon: 'person', label: 'Обо мне', variant: 'dock' });

    expect(markup).not.toContain('group-hover:opacity-100');
    expect(classesOf(markup)).not.toContain('group');
  });

  it('вызывает onClick по клику', () => {
    const onClick = vi.fn();
    const tree = NavItem({
      icon: 'settings',
      label: 'Настройки',
      variant: 'dock',
      onClick,
    }) as unknown as ReactElement<{ onClick?: () => void }>;

    expect(tree.type).toBe('button');
    tree.props.onClick?.();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('пробрасывает className и доступен из корня пакета', () => {
    expect(
      classesOf(render({ icon: 'home', label: 'Главная', variant: 'dock', className: 'mt-2' })),
    ).toContain('mt-2');
    expect(NavItemFromRoot).toBe(NavItem);
    expect(
      renderToStaticMarkup(
        createElement(NavItemFromRoot, {
          icon: 'home',
          label: 'Главная',
          variant: 'dock',
          href: '/',
        }),
      ),
    ).toContain('aria-label="Главная"');
  });
});
