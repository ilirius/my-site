/**
 * Склейка CSS-классов без внешних зависимостей.
 *
 * Используется в `apps/web`, когда классы собираются условно (открытая шторка,
 * активный пункт, вариант рендера). Принимает строки, ложные значения
 * (`false`, `null`, `undefined`) и вложенные массивы; пустые элементы
 * отбрасываются.
 */
export type ClassValue = string | false | null | undefined | ClassValue[];

/**
 * Собирает непустые классы через пробел.
 *
 * @example
 * cn('bottom-sheet', isOpen && 'open') // → 'bottom-sheet open'
 */
export function cn(...values: ClassValue[]): string {
  const result: string[] = [];

  for (const value of values) {
    if (!value) continue;

    if (Array.isArray(value)) {
      const nested = cn(...value);
      if (nested) result.push(nested);
      continue;
    }

    result.push(value);
  }

  return result.join(' ');
}
