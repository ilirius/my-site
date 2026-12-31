import { z } from 'zod';

import { ImageAssetSchema } from './image';

/**
 * Карточка проекта в ленте опыта: ведёт на `/projects/<slug>`.
 * `image` необязательно — карточки без иллюстрации рендерятся текстовыми.
 */
export const ProjectCardSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  image: ImageAssetSchema.optional(),
  /**
   * Выделенная карточка макета (первая запись: левая акцентная
   * рамка + градиентная полоса). Необязательный флаг презентации.
   */
  highlighted: z.boolean().optional(),
});

/**
 * Запись опыта: период, компания и не менее одной карточки проекта.
 */
export const ExperienceEntrySchema = z.object({
  id: z.string().min(1),
  period: z.string().min(1),
  company: z.string().min(1),
  projects: z.array(ProjectCardSchema).min(1),
});

export type ProjectCardData = z.infer<typeof ProjectCardSchema>;
export type ExperienceEntry = z.infer<typeof ExperienceEntrySchema>;
