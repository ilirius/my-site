import { ExperienceEntrySchema } from '@/src/shared/lib/schemas';

/**
 * Мок-данные ленты «Опыт & Проекты» — дословно из макета
 * (`.stitch/extracted/report-home.md`, §3.1 и §7 «Тексты»).
 *
 * Три записи опыта и четыре карточки проектов. `id` записи используется как
 * идентификатор элемента ленты и ключ активной точки
 * (`features/timeline-observer`), `slug` карточки — маршрут `/projects/<slug>`.
 */
export const experienceEntries = ExperienceEntrySchema.array().parse([
  {
    id: 'tech-corp',
    period: '2023 - НАСТ. ВРЕМЯ',
    company: 'TechCorp',
    projects: [
      {
        slug: 'microservices-migration',
        title: 'Миграция на Микросервисы',
        summary:
          'Полный рефакторинг монолитной архитектуры в распределенную систему. Улучшена отказоустойчивость и снижено время развертывания на 40%.',
        tags: ['KUBERNETES', 'GO', 'gRPC'],
        highlighted: true,
      },
    ],
  },
  {
    id: 'data-gen',
    period: '2021 - 2023',
    company: 'DataGen',
    projects: [
      {
        slug: 'stream-processing',
        title: 'Система Обработки Потоковых Данных',
        summary:
          'Разработка конвейера данных реального времени для анализа поведения пользователей, обрабатывающего более 10k событий в секунду.',
        tags: ['KAFKA', 'PYTHON', 'CLICKHOUSE'],
      },
      {
        slug: 'analytics-dashboard',
        title: 'Внутренний Дашборд Аналитики',
        summary:
          'Создание высокопроизводительного пользовательского интерфейса для визуализации сложных графов данных и метрик производительности системы.',
        tags: ['REACT', 'D3.JS'],
      },
    ],
  },
  {
    id: 'startup-x',
    period: '2019 - 2021',
    company: 'StartupX',
    projects: [
      {
        slug: 'ml-platform',
        title: 'Платформа Машинного Обучения',
        summary:
          'Архитектура и реализация инфраструктуры для обучения и развертывания ML моделей в облаке, предоставление API для клиентских приложений.',
        tags: ['AWS', 'DOCKER', 'TENSORFLOW'],
        image: {
          src: '/images/ml-architecture.jpg',
          alt: 'Визуализация архитектуры машинного обучения',
        },
      },
    ],
  },
]);

/** Плоский список карточек проектов ленты (4 штуки). */
export const projectCards = experienceEntries.flatMap((entry) => entry.projects);
