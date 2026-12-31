'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@/src/shared/lib/cn';

/** Вариант эффекта: `field` — слой `.bg-glow`, `spot` — пятно `.cursor-glow`. */
export type AmbientGlowVariant = 'field' | 'spot';

export interface AmbientGlowProps {
  /** Какой слой рендерится и двигается за курсором. По умолчанию `field`. */
  variant?: AmbientGlowVariant;
  /** Escape-hatch для внешних классов слоя. */
  className?: string;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const FINE_POINTER_QUERY = '(pointer: fine)';

const SPOTLIGHT_SELECTOR = '.spotlight-card';

interface PointerSample {
  x: number;
  y: number;
  target: EventTarget | null;
}

/**
 * Фоновые эффекты курсора (design.md §11.1).
 *
 * Один слушатель `pointermove` на `window`, объединённый через
 * `requestAnimationFrame`: не более одной записи в кадр.
 * - `variant="field"` рендерит `.bg-glow` и пишет `--cursor-x` / `--cursor-y`
 *   на `document.documentElement` (радиальный градиент слоя следует за курсором
 *   начиная с `48rem`);
 * - `variant="spot"` рендерит `.cursor-glow` (600px) и двигает его через
 *   `left`/`top` по ref — плавное отставание даёт CSS-переход;
 * - в обоих вариантах spotlight-переменные `--mouse-x` / `--mouse-y` пишутся
 *   карточке, найденной через `event.target.closest('.spotlight-card')`
 *   (делегирование вместо обхода всех карточек, как в макете).
 *
 * Эффект полностью отключается при `prefers-reduced-motion: reduce` и на
 * устройствах с грубым указателем (`(pointer: fine)` не выполняется).
 */
export function AmbientGlow({ variant = 'field', className }: AmbientGlowProps) {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    const finePointer = window.matchMedia(FINE_POINTER_QUERY);

    let frame = 0;
    let sample: PointerSample | null = null;

    const update = () => {
      frame = 0;

      const current = sample;
      sample = null;
      if (!current) return;

      if (variant === 'field') {
        const root = document.documentElement;
        root.style.setProperty('--cursor-x', `${current.x}px`);
        root.style.setProperty('--cursor-y', `${current.y}px`);
      }

      if (variant === 'spot') {
        const glow = glowRef.current;
        if (glow) {
          glow.style.left = `${current.x}px`;
          glow.style.top = `${current.y}px`;
        }
      }

      const target = current.target;
      const card =
        target instanceof Element
          ? target.closest<HTMLElement>(SPOTLIGHT_SELECTOR)
          : null;

      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${current.x - rect.left}px`);
        card.style.setProperty('--mouse-y', `${current.y - rect.top}px`);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (reducedMotion.matches || !finePointer.matches) return;

      sample = { x: event.clientX, y: event.clientY, target: event.target };
      if (frame) return;

      frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [variant]);

  if (variant === 'spot') {
    return (
      <div
        ref={glowRef}
        aria-hidden="true"
        className={cn('cursor-glow', className)}
      />
    );
  }

  return <div aria-hidden="true" className={cn('bg-glow', className)} />;
}
