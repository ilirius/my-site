import { ProfileSchema } from '@/src/shared/lib/schemas';

/**
 * Мок-данные профиля — дословно из макета «Kinetic Portfolio System»
 * (`.stitch/extracted/report-home.md`, §7 «Тексты»).
 *
 * `parse()` выполняется на этапе загрузки модуля: расхождение данных со схемой
 * падает при SSG-сборке, а не во время выполнения (design.md §9).
 */
export const profile = ProfileSchema.parse({
  name: 'Иван Гаврилов',
  role: 'Инженер Архитектуры',
  heroDescription:
    'Разрабатываю высоконагруженные системы и архитектурные решения для данных. Специализируюсь на создании отказоустойчивых, масштабируемых инфраструктур, которые объединяют производительность и чистый дизайн кода.',
  summary: [
    'Опытный системный инженер с более чем 5-летним опытом построения распределенных систем.',
    'Уделяю особое внимание надежности, автоматизации процессов и чистоте кода.',
  ],
  location: 'Москва, Россия (Удаленно)',
  currentPosition: 'Senior Backend Engineer @ TechCorp',
  avatar: {
    src: '/images/avatar.jpg',
    alt: 'Иван Гаврилов',
  },
  socials: {
    telegram: 'https://t.me/ivan_gavrilov',
    github: 'https://github.com/ivan-gavrilov',
    mail: 'mailto:ivan.gavrilov@example.com',
  },
});
