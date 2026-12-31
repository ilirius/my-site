import type { ProjectDetail } from '@/src/shared/lib/schemas';

import { projects } from './projects.data';

/**
 * Строит реестр проектов по `slug`.
 *
 * @throws {Error} если в списке встретился дублирующийся `slug`
 * (контракт `portfolio-content`: «Уникальность slug»).
 */
export function buildRegistry(
  details: readonly ProjectDetail[],
): ReadonlyMap<string, ProjectDetail> {
  const registry = new Map<string, ProjectDetail>();

  for (const detail of details) {
    if (registry.has(detail.slug)) {
      throw new Error(`Duplicate project slug: ${detail.slug}`);
    }

    registry.set(detail.slug, detail);
  }

  return registry;
}

/** Реестр детальных проектов, собранный при загрузке модуля. */
export const projectRegistry = buildRegistry(projects);

/** Все `slug` проектов — источник для `generateStaticParams()`. */
export const PROJECT_SLUGS: readonly string[] = Array.from(projectRegistry.keys());

/** Возвращает проект по `slug` или `undefined`, если такого нет. */
export function getProjectBySlug(slug: string): ProjectDetail | undefined {
  return projectRegistry.get(slug);
}
