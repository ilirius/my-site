import { z } from 'zod';

/**
 * Режим темы: три значения контракта `theming`.
 * `system` разрешается через `prefers-color-scheme` во время выполнения
 * (`shared/model/app-state.tsx`).
 */
export const ThemeModeSchema = z.enum(['light', 'dark', 'system']);

/**
 * Активный раздел навигации: `home` — начало главной, `projects` —
 * `#timeline-section` (и страница проекта), `about` — `#about`.
 */
export const ActiveSectionSchema = z.enum(['home', 'projects', 'about']);

export type ThemeMode = z.infer<typeof ThemeModeSchema>;
export type ActiveSection = z.infer<typeof ActiveSectionSchema>;
