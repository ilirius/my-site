import { z } from 'zod';

import { ImageAssetSchema } from './image';

/**
 * Социальные ссылки профиля (футер и контактные ссылки).
 * `mail` — ссылка вида `mailto:`.
 */
export const SocialsSchema = z.object({
  telegram: z.string().url(),
  github: z.string().url(),
  mail: z.string().url(),
});

/**
 * Профиль владельца портфолио.
 *
 * Контракт (`openspec/changes/adopt-kinetic-portfolio-layout/specs/portfolio-content`):
 * имя, роль, hero-описание, абзацы краткого резюме, локация, текущая позиция,
 * аватар и три социальные ссылки.
 */
export const ProfileSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  heroDescription: z.string().min(1),
  summary: z.array(z.string().min(1)).min(1),
  location: z.string().min(1),
  currentPosition: z.string().min(1),
  avatar: ImageAssetSchema,
  socials: SocialsSchema,
});

export type Socials = z.infer<typeof SocialsSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
