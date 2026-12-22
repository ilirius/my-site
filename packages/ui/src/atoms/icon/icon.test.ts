import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Icon } from './Icon';
import { ICON_NAMES, ICONS } from './icons.registry';

const render = (props: Parameters<typeof Icon>[0]) =>
  renderToStaticMarkup(createElement(Icon, props));

describe('icons registry', () => {
  it('содержит полный набор иконок из макета', () => {
    expect(ICON_NAMES).toEqual([
      'account-tree',
      'arrow-back',
      'arrow-forward',
      'brightness-auto',
      'check',
      'dark-mode',
      'github',
      'grid-view',
      'home',
      'light-mode',
      'location-on',
      'mail',
      'person',
      'route',
      'settings',
      'target',
      'telegram',
      'work',
    ]);
    expect(ICON_NAMES).toHaveLength(18);
  });

  it('у каждой иконки есть описание, viewBox и данные пути', () => {
    for (const name of ICON_NAMES) {
      const definition = ICONS[name];

      expect(definition.description.length, `${name}: описание`).toBeGreaterThan(
        10,
      );
      expect(definition.viewBox, `${name}: viewBox`).toMatch(/^-?\d+ -?\d+/);
      expect(definition.outlined, `${name}: outlined`).toMatch(/^[Mm]/);
      expect(definition.outlined.length, `${name}: длина пути`).toBeGreaterThan(
        20,
      );
    }
  });

  it('контурные иконки lucide используют viewBox 0 0 24 24', () => {
    for (const name of ICON_NAMES) {
      const definition = ICONS[name];

      if (definition.rendering === 'stroke') {
        expect(definition.viewBox, name).toBe('0 0 24 24');
        expect('filled' in definition, `${name}: без залитой формы`).toBe(false);
      } else {
        expect(definition.viewBox, name).toBe('0 -960 960 960');
      }
    }
  });
});

describe('Icon', () => {
  it('рендерит svg с глифом Material Symbols', () => {
    const markup = render({ name: 'home' });

    expect(markup).toContain('<svg');
    expect(markup).toContain('viewBox="0 -960 960 960"');
    expect(markup).toContain(ICONS.home.outlined);
    expect(markup).toContain('fill="currentColor"');
  });

  it('рендерит контурную иконку без заливки', () => {
    const markup = render({ name: 'github' });

    expect(markup).toContain('fill="none"');
    expect(markup).toContain('stroke="currentColor"');
    expect(markup).toContain('stroke-width="2"');
  });

  it('по умолчанию декоративна и скрыта от скринридеров', () => {
    const markup = render({ name: 'check' });

    expect(markup).toContain('aria-hidden="true"');
    expect(markup).not.toContain('role="img"');
    expect(markup).not.toContain('aria-label');
  });

  it('с доступным именем становится role="img"', () => {
    const markup = render({ name: 'check', label: 'Выбрано' });

    expect(markup).toContain('role="img"');
    expect(markup).toContain('aria-label="Выбрано"');
    expect(markup).not.toContain('aria-hidden');
  });

  it('переключается на залитую форму глифа', () => {
    const outlined = render({ name: 'home' });
    const filled = render({ name: 'home', filled: true });

    expect(outlined).toContain(ICONS.home.outlined);
    expect(filled).toContain(ICONS.home.filled);
    expect(filled).not.toContain(ICONS.home.outlined);
  });

  it('игнорирует filled у иконок без залитой формы', () => {
    const outlined = render({ name: 'github' });
    const filled = render({ name: 'github', filled: true });

    expect(filled).toBe(outlined);
  });

  it('подставляет классы размеров и пробрасывает className', () => {
    expect(render({ name: 'home' })).toContain('size-6');
    expect(render({ name: 'home', size: 'xs' })).toContain('size-4');
    expect(render({ name: 'home', size: 'xl' })).toContain('size-12');
    expect(render({ name: 'home', className: 'text-[var(--color-primary)]' })).toContain(
      'shrink-0 size-6 text-[var(--color-primary)]',
    );
  });
});
