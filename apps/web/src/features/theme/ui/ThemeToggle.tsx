'use client';

import { ThemeSwitcher } from '@repo/ui';

import { useTheme } from '@/src/shared/model/app-state';

/**
 * Переключатель темы: связывает состояние `useTheme` из
 * `shared/model/app-state` с молекулой `ThemeSwitcher` из `@repo/ui`.
 *
 * Рендерится внутри шторки настроек (`SettingsBottomSheet`), поэтому
 * собственных отступов не добавляет.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return <ThemeSwitcher value={theme} onChange={setTheme} />;
}
