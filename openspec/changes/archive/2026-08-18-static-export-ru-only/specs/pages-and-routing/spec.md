## MODIFIED Requirements

### Requirement: Секция «Главная» (Hero)
Система SHALL отображать hero-секцию в верхней части страницы со следующими элементами:

- Логотип «IG» в верхнем левом углу
- Приветствие: «Привет, меня зовут Иван Гаврилов»
- Подзаголовок: «Front-End Developer»
- Навигационное меню из 5 пунктов-якорей: About (#about), Experience (#experience), Projects (#projects), Tech Stack (#tech-stack), Contact (#contact)
- Переключатель темы (Light/Dark/System)

#### Scenario: Отображение hero-секции
- **WHEN** посетитель открывает сайт
- **THEN** отображается hero-секция с приветствием и навигационным меню

### Requirement: Секция «Обо мне» (About)
Система SHALL отображать секцию с `id="about"` и контентом:

- Заголовок «Кто я?»
- 4 блока характеристик: Fast, Responsive, Intuitive, Dynamic
- Фотография и краткая автобиография
- Блок «Факты обо мне»
- Облако тегов интересов (Programming, Cinema, Graphics, Cars, Fantasy, Fantastic, IT, Design, Photography, Mythology)

#### Scenario: Отображение секции About
- **WHEN** посетитель скроллит страницу до `#about`
- **THEN** отображается секция с заголовком «Кто я?» и блоками характеристик

### Requirement: SSG для главной страницы
Единственная страница `/` SHALL быть статически сгенерирована на этапе сборки (Static Site Generation) в режиме экспорта `output: "export"` для GitHub Pages.

#### Scenario: Сборка SPA
- **WHEN** выполняется `next build`
- **THEN** главная страница генерируется в статический HTML со всеми секциями в `apps/web/out/`
