'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type Context,
  type ReactNode,
} from 'react';

import {
  ActiveSectionSchema,
  ThemeModeSchema,
  type ActiveSection,
  type ThemeMode,
} from '@/src/shared/lib/schemas';

/**
 * Сквозное состояние приложения (design.md §4.3, §10, §11.4–11.5).
 *
 * Три независимых контекста, чтобы переключение шторки не перерисовывало
 * навигацию и наоборот:
 * - `theme` — режим темы (`light` | `dark` | `system`), ключ `localStorage`
 *   `theme`, по умолчанию `dark`; синхронизирует класс `.dark` на `<html>`
 *   и `color-scheme`, слушает `prefers-color-scheme` в режиме `system`;
 * - `activeSection` — активный раздел навигации (`home` | `projects` | `about`);
 * - `isSettingsOpen` — видимость шторки настроек.
 *
 * Значения проверяются Zod-схемами (`ThemeModeSchema`, `ActiveSectionSchema`):
 * невалидное значение отклоняется.
 */

/** Ключ `localStorage`, который читает скрипт первичной отрисовки в `app/layout.tsx`. */
export const THEME_STORAGE_KEY = 'theme';

/** Тема по умолчанию при первом визите (design.md §4). */
export const DEFAULT_THEME: ThemeMode = 'dark';

/** Активный раздел по умолчанию — начало главной страницы. */
export const DEFAULT_ACTIVE_SECTION: ActiveSection = 'home';

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';
const DARK_CLASS = 'dark';

/* -------------------------------------------------------------------------- */
/* Тема: внешнее хранилище + синхронизация с DOM                                   */
/* -------------------------------------------------------------------------- */

type StoreListener = () => void;

const themeListeners = new Set<StoreListener>();

function readStoredTheme(): ThemeMode | null {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    const parsed = ThemeModeSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    // `localStorage` недоступен (приватный режим, отключённое хранилище).
    return null;
  }
}

function getThemeSnapshot(): ThemeMode {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  return readStoredTheme() ?? DEFAULT_THEME;
}

function getServerThemeSnapshot(): ThemeMode {
  return DEFAULT_THEME;
}

function subscribeTheme(listener: StoreListener): () => void {
  themeListeners.add(listener);
  window.addEventListener('storage', listener);

  return () => {
    themeListeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function notifyThemeListeners(): void {
  for (const listener of themeListeners) {
    listener();
  }
}

/** Разрешает режим темы в фактическую тему с учётом `prefers-color-scheme`. */
function resolveTheme(mode: ThemeMode): 'dark' | 'light' {
  if (mode !== 'system') return mode;

  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light';
}

/** Применяет тему к документу: класс `.dark` на `<html>` и `color-scheme`. */
function applyTheme(mode: ThemeMode): void {
  const isDark = resolveTheme(mode) === 'dark';
  const root = document.documentElement;

  root.classList.toggle(DARK_CLASS, isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';
}

function persistTheme(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Хранилище недоступно — тема остаётся в памяти до перезагрузки.
  }
}

/* -------------------------------------------------------------------------- */
/* Контракты контекстов                                                       */
/* -------------------------------------------------------------------------- */

export interface ThemeState {
  /** Выбранный режим темы. */
  theme: ThemeMode;
  /** Устанавливает режим темы и сохраняет его в `localStorage`. */
  setTheme: (next: ThemeMode) => void;
}

export interface ActiveSectionState {
  /** Активный раздел навигации. */
  activeSection: ActiveSection;
  /** Переключает активный раздел (невалидное значение игнорируется). */
  setActiveSection: (next: ActiveSection) => void;
}

export interface SettingsSheetState {
  /** Открыта ли шторка настроек. */
  isSettingsOpen: boolean;
  /** Открывает шторку. */
  openSettings: () => void;
  /** Закрывает шторку. */
  closeSettings: () => void;
  /** Переключает видимость шторки. */
  toggleSettings: () => void;
}

const ThemeContext = createContext<ThemeState | null>(null);
const ActiveSectionContext = createContext<ActiveSectionState | null>(null);
const SettingsSheetContext = createContext<SettingsSheetState | null>(null);

/* -------------------------------------------------------------------------- */
/* Провайдеры                                                                 */
/* -------------------------------------------------------------------------- */

function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    applyTheme(theme);
    persistTheme(theme);

    if (theme !== 'system') return;

    const media = window.matchMedia(DARK_SCHEME_QUERY);
    const handleChange = () => applyTheme('system');

    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    const parsed = ThemeModeSchema.safeParse(next);
    if (!parsed.success) return;

    persistTheme(parsed.data);
    applyTheme(parsed.data);
    notifyThemeListeners();
  }, []);

  const value = useMemo<ThemeState>(() => ({ theme, setTheme }), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function ActiveSectionProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSectionState] = useState<ActiveSection>(
    DEFAULT_ACTIVE_SECTION,
  );

  const setActiveSection = useCallback((next: ActiveSection) => {
    const parsed = ActiveSectionSchema.safeParse(next);
    if (!parsed.success) return;

    setActiveSectionState((previous) =>
      previous === parsed.data ? previous : parsed.data,
    );
  }, []);

  const value = useMemo<ActiveSectionState>(
    () => ({ activeSection, setActiveSection }),
    [activeSection, setActiveSection],
  );

  return (
    <ActiveSectionContext.Provider value={value}>
      {children}
    </ActiveSectionContext.Provider>
  );
}

function SettingsSheetProvider({ children }: { children: ReactNode }) {
  const [isSettingsOpen, setSettingsOpen] = useState(false);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const toggleSettings = useCallback(() => setSettingsOpen((previous) => !previous), []);

  const value = useMemo<SettingsSheetState>(
    () => ({ isSettingsOpen, openSettings, closeSettings, toggleSettings }),
    [isSettingsOpen, openSettings, closeSettings, toggleSettings],
  );

  return (
    <SettingsSheetContext.Provider value={value}>
      {children}
    </SettingsSheetContext.Provider>
  );
}

/**
 * Корневой провайдер состояния приложения: тема, активный раздел навигации и
 * шторка настроек. Монтируется в `app/layout.tsx` вокруг всего дерева.
 */
export function AppStateProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ActiveSectionProvider>
        <SettingsSheetProvider>{children}</SettingsSheetProvider>
      </ActiveSectionProvider>
    </ThemeProvider>
  );
}

/* -------------------------------------------------------------------------- */
/* Хуки                                                                       */
/* -------------------------------------------------------------------------- */

function useRequiredContext<T>(context: Context<T | null>, hookName: string): T {
  const value = useContext(context);

  if (value === null) {
    throw new Error(`${hookName} должен использоваться внутри <AppStateProvider>`);
  }

  return value;
}

/** Текущий режим темы и его переключатель. */
export function useTheme(): ThemeState {
  return useRequiredContext(ThemeContext, 'useTheme');
}

/** Активный раздел навигации и его переключатель. */
export function useActiveSection(): ActiveSectionState {
  return useRequiredContext(ActiveSectionContext, 'useActiveSection');
}

/** Состояние шторки настроек и её открытие/закрытие. */
export function useSettingsSheet(): SettingsSheetState {
  return useRequiredContext(SettingsSheetContext, 'useSettingsSheet');
}
