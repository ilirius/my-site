# MANIFEST — снапшот системных и агентских промптов

- **Дата переноса (архивации):** 2026-12-28 21:43:38 (UTC+3)
- **Каталог архива:** `.pi/archive/2026-12-28/` (дата переноса в имени каталога)
- **Ветка:** `chore/refresh-system-and-agent-prompts`
- **Причина:** подготовка к обновлению и чистке промптов; живые пути освобождены.
- **Сохранение дат:** файлы перенесены через `git mv` / `cp -p`, mtime оригиналов сохранён (колонка
  «mtime»).
- **Индексация:** `.pi/archive/` добавлен в `.piignore` — снапшот не попадает в pi-knowledge.

Всего файлов: 14

| Исходный путь (было)               | Путь в архиве (стало, `git mv`)                           | Размер, Б | mtime            | sha256 (16)        |
| :--------------------------------- | :-------------------------------------------------------- | --------: | :--------------- | :----------------- |
| `.pi/APPEND_SYSTEM.md`             | `.pi/archive/2026-12-28/.pi/APPEND_SYSTEM.md`             |      3327 | 2026-12-28 19:19 | `d48ed6594965dce5` |
| `.pi/SYSTEM.md`                    | `.pi/archive/2026-12-28/.pi/SYSTEM.md`                    |      2229 | 2026-08-19 20:19 | `63d0dda92aff55c8` |
| `.pi/agents/0.stitch-extractor.md` | `.pi/archive/2026-12-28/.pi/agents/0.stitch-extractor.md` |      1799 | 2026-12-22 22:41 | `c9acef6a4adb5a79` |
| `.pi/agents/1.spec-architect.md`   | `.pi/archive/2026-12-28/.pi/agents/1.spec-architect.md`   |       567 | 2026-12-22 22:42 | `eedde8373c5ab044` |
| `.pi/agents/1.spec-designer.md`    | `.pi/archive/2026-12-28/.pi/agents/1.spec-designer.md`    |      1158 | 2026-12-22 22:42 | `04ce26d0a0249d52` |
| `.pi/agents/2.ui-architect.md`     | `.pi/archive/2026-12-28/.pi/agents/2.ui-architect.md`     |       604 | 2026-12-22 22:41 | `d62379d23fe5b2f2` |
| `.pi/agents/3.fsd-architect.md`    | `.pi/archive/2026-12-28/.pi/agents/3.fsd-architect.md`    |       664 | 2026-12-22 22:41 | `77c6631f38fab69a` |
| `.pi/agents/4.qa-architect.md`     | `.pi/archive/2026-12-28/.pi/agents/4.qa-architect.md`     |       580 | 2026-12-22 22:41 | `b8e1522f1e7dae86` |
| `.pi/agents/fsd-coder.md`          | `.pi/archive/2026-12-28/.pi/agents/fsd-coder.md`          |       789 | 2026-12-22 22:41 | `87ac21325e214613` |
| `.pi/agents/qa-coder.md`           | `.pi/archive/2026-12-28/.pi/agents/qa-coder.md`           |       747 | 2026-12-22 22:41 | `d088f4a6d624e9bc` |
| `.pi/agents/ui-coder.md`           | `.pi/archive/2026-12-28/.pi/agents/ui-coder.md`           |      1321 | 2026-12-22 22:41 | `db14044ab5332278` |
| `AGENTS.md`                        | `.pi/archive/2026-12-28/AGENTS.md`                        |      3166 | 2026-12-23 10:39 | `006b1f2d7748c759` |
| `SYSTEM.md`                        | `.pi/archive/2026-12-28/SYSTEM.md`                        |      3491 | 2026-08-24 21:43 | `6f50807715b56cfe` |
| `~/.pi/agent/APPEND_SYSTEM.md`     | `.pi/archive/2026-12-28/home-pi/APPEND_SYSTEM.md`         |       507 | 2026-08-16 21:03 | `21757f35b07b274e` |

## Примечания

- `home-pi/APPEND_SYSTEM.md` — копия файла вне репозитория (`~/.pi/agent/APPEND_SYSTEM.md`),
  оригинал не перемещался.
- `SYSTEM.md` в корне — легаси-дубль старого роутер-протокола, в системный промпт не входил.
- `openspec/` не затронут: ссылок на эти файлы в `openspec/` нет, активных change нет.
