import { z } from 'zod';

/**
 * Изображение контента: путь в `apps/web/public` (например `/images/avatar.jpg`)
 * и текстовое описание для `alt`.
 */
export const ImageAssetSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
});

export type ImageAsset = z.infer<typeof ImageAssetSchema>;
