import { z } from 'zod';

import { ImageAssetSchema } from './image';

/**
 * Карточка «Интерфейсного решения» на детальной странице проекта.
 */
export const SolutionSchema = z.object({
  image: ImageAssetSchema,
  title: z.string().min(1),
  description: z.string().min(1),
});

/**
 * Метрика блока «Архитектура & Производительность» (`400%`, `12ms`).
 */
export const MetricSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
});

/**
 * Проект детальной страницы `/projects/[slug]`.
 *
 * Контракт (`portfolio-content`): ровно два решения и ровно две метрики —
 * макет детальной страницы всегда содержит две карточки решений и две
 * метрики, поэтому длина массивов зафиксирована.
 */
export const ProjectDetailSchema = z.object({
  slug: z.string().min(1),
  category: z.string().min(1),
  year: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  cover: ImageAssetSchema,
  challenge: z.string().min(1),
  solutions: z.array(SolutionSchema).length(2),
  metrics: z.array(MetricSchema).length(2),
  architecture: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
});

export type Solution = z.infer<typeof SolutionSchema>;
export type Metric = z.infer<typeof MetricSchema>;
export type ProjectDetail = z.infer<typeof ProjectDetailSchema>;
