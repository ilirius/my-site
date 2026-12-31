'use client';

import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react';

import { cn } from '@/src/shared/lib/cn';
import { useSettingsSheet } from '@/src/shared/model/app-state';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusableElements(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

export interface SettingsBottomSheetProps {
  /**
   * Содержимое шторки — слот композиции: страница передаёт `<ThemeToggle />`
   * (features не импортируют друг друга, design.md §8).
   */
  children?: ReactNode;
  /** Escape-hatch для внешних классов панели. */
  className?: string;
}

/**
 * Шторка настроек (design.md §11.4, `.stitch/extracted/report-home.md` §4.3).
 *
 * Контракт:
 * - подложка `backdrop` + панель `bottom-sheet` (класс `open` переключается по
 *   состоянию `isSettingsOpen` из `shared/model/app-state`);
 * - ручка-индикатор и заголовок «Тема оформления»;
 * - доступность: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`,
 *   фокус переходит на панель при открытии, `Tab`/`Shift+Tab` удерживается
 *   внутри панели, `Escape` и клик по подложке закрывают шторку, прокрутка
 *   `body` блокируется, фокус возвращается на кнопку-триггер;
 * - шторка не размонтируется при закрытии: остаётся в DOM с `inert` и
 *   `aria-hidden`, чтобы анимация `transform` доигрывала.
 */
export function SettingsBottomSheet({
  children,
  className,
}: SettingsBottomSheetProps) {
  const { isSettingsOpen, closeSettings } = useSettingsSheet();
  const headingId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const handleBackdropClick = useCallback(() => {
    closeSettings();
  }, [closeSettings]);

  // Открытие: захват фокуса, блокировка прокрутки, Escape/Tab-ловушка.
  // Закрытие (cleanup): возврат фокуса на кнопку-триггер и снятие блокировки.
  useEffect(() => {
    if (!isSettingsOpen) return;

    const panel = panelRef.current;
    if (!panel) return;

    const activeElement = document.activeElement;
    triggerRef.current = activeElement instanceof HTMLElement ? activeElement : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSettings();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusableElements(panel);

      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      const current = document.activeElement;
      const isInside = current instanceof Node && panel.contains(current);

      if (event.shiftKey) {
        if (!isInside || current === first || current === panel) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (!isInside || current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
      triggerRef.current = null;
    };
  }, [isSettingsOpen, closeSettings]);

  return (
    <>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Закрыть настройки"
        aria-hidden={!isSettingsOpen}
        inert={!isSettingsOpen}
        onClick={handleBackdropClick}
        className={cn(
          'backdrop fixed inset-0 z-50 bg-black/50',
          isSettingsOpen && 'open',
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        aria-hidden={!isSettingsOpen}
        inert={!isSettingsOpen}
        tabIndex={-1}
        data-state={isSettingsOpen ? 'open' : 'closed'}
        className={cn(
          'bottom-sheet fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-white/10 bg-surface-container-high p-6',
          'focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none',
          isSettingsOpen && 'open',
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-white/20"
        />
        <h3 id={headingId} className="mb-6 text-title-md text-on-surface">
          Тема оформления
        </h3>
        <div className="flex flex-col gap-2">{children}</div>
      </div>
    </>
  );
}
