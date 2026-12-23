## 1. Delta-спеки

- [x] 1.1 Delta `specs/architecture/spec.md`: MODIFIED «Feature-Sliced Design в apps/web» — описание сжато до строки со слоями, добавлен сценарий «Слои создаются по мере наполнения»; проверить: длина описания < 500 симв., все три прежних сценария на месте
- [x] 1.2 Delta `specs/project-overview/spec.md`: MODIFIED «Одностраничное SPA с якорной навигацией» — описание сжато, добавлены сценарии «Статический экспорт» и «Будущие подстраницы проектов»; проверить: длина описания < 500 симв., оба прежних сценария на месте

## 2. Применение

- [x] 2.1 Применить дельты к `openspec/specs/architecture/spec.md` и `openspec/specs/project-overview/spec.md`; проверить: `git diff -- openspec/specs` показывает только два изменённых блока требований

## 3. Верификация

- [x] 3.1 `openspec validate --specs --strict`; проверить: 8 passed, 0 failed, предупреждений о длине описаний нет
- [x] 3.2 `openspec validate split-long-spec-requirements --strict` и `openspec list`; проверить: change valid, после архивации активных change'ей нет
- [x] 3.3 Заархивировать change в `openspec/changes/archive/`; проверить: каталог `openspec/changes/` содержит только `archive/`
