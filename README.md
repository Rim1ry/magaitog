# Гид по выставке («Тишина форм») — демонстрация AI Agent Harness

Практический кейс применения **AI Agent Harness** для разработки программного продукта полного цикла: от сырого PDF-брифа ([`1 заданеи.pdf`](1%20заданеи.pdf)) до работающего офлайн-приложения на React Native и Expo, модульных и интеграционных тестов, QA-аудита и релизного пакета.

Продукт внутри кейса — мобильный и веб-гид **«Гид по выставке»** для вымышленного музея **«Форма»** и выставки скульптуры **«Тишина форм»** (4 зала, 16 работ, 12 экранов, полная автономность без бэкенда).

---

## 1. О проекте

Цель приложения — превратить посещение выставки в понятный маршрут под время, интересы и темп человека, учитывая загруженность залов и сохраняя прогресс локально после каждого действия.

Что реализовано в первой версии (`v0.1.0`):

- **12 экранов пользовательского сценария (Э1–Э12)** и **3 системных состояния (С1–С3)**: старт с карточкой продолжения визита, каталог из 3 выставок (1 полностью интерактивная + 2 демо), страница выставки, 3-шаговый мастер настройки (время, интересы, темп), маршрут в двух видах (интерактивная SVG-карта залов и список), карточка экспоната, избранное, экран загруженности залов с перестроением маршрута и итог посещения.
- **Детерминированный движок маршрута (`route-engine`):** подбирает 10–14 работ под выбранный лимит (30 / 60 / 90 / 120 минут), темп (2 / 4 / 7 минут на работу) и интересы, учитывает переходы между залами, штрафует перегруженные залы и позволяет перестроить будущую часть маршрута без сброса уже просмотренных работ.
- **Offline-first архитектура:** весь контент выставки, 16 векторных силуэтов, схема залов, шрифты и симуляция загруженности (`OccupancyProvider`) находятся внутри клиентского бандла; состояние визита сохраняется локально через `AsyncStorage` / `localStorage`.

---

## 2. Архитектура AI Agent Harness

Основная инженерная задача этого репозитория — показать, как **AI Agent Harness** превращает набор языковых моделей в управляемый конвейер разработки. Вместо монолитного промпта «сделай приложение» работа строится на пяти взаимосвязанных слоях: ролевой дисциплине, модульных скилах, контрольных точках с человеком, контрактной разработке и параллельном исполнении в рое (`/swarm`).

### 2.1. Слой правил и ролевой модели

Базовый регламент зафиксирован в [`GEMINI.md`](GEMINI.md). Команда разделена на **10 специализированных ролей** с непересекающейся зоной ответственности:

| Роль | Зона ответственности в харнессе |
|:---|:---|
| **`[PM]`** | Ведёт бриф с шефом, фиксирует скоуп и риски, управляет переходами и контрольными точками. |
| **`[BA]`** | Исследует целевую аудиторию, строит CJM и формулирует проверяемые User Stories. |
| **`[UX Analyst]`** | Проектирует информационную архитектуру, Screen Flow, low-fidelity вайрфреймы и состояния. |
| **`[Art Director]`** | Задаёт визуальную метафору, калибрует плотность и динамику, синхронизирует стиль с кодом. |
| **`[Graphic Designer]`** | Создаёт логотип-монограмму, линейные иконки, паттерны и визуальный язык экспонатов. |
| **`[UI Designer]`** | Собирает UI-кит и дизайн-токены во всех состояниях, переносит вайрфреймы в чистовые макеты. |
| **`[Copywriter]`** | Пишет реальные интерфейсные тексты, паспорта и описания работ без заглушек и канцелярита. |
| **`[Lead Dev]`** | Проектирует стек, структуру каталогов, схемы данных, контракты TypeScript и декомпозицию (WBS). |
| **`[Full-Stack Dev]`** | Пишет рабочий код и релизную обвязку строго по контрактам Лида и токенам Дизайнера. |
| **`[QA Lead]`** | Штатный скептик на всех этапах: ищет логические дыры, проверяет контраст, доступность и код. |

Ключевой механизм этого слоя — **институционализированный спор между ролями**. `[QA Lead]` оспаривает допущения аналитика и дизайнера до написания кода, `[Lead Dev]` отсекает избыточный стек (например, отказ от нативного MMKV в пользу универсального `AsyncStorage` с веб-адаптером для запуска в Expo Go и браузере), а человек («шеф») может адресовать вопрос любой роли напрямую через `@тег`.

### 2.2. Модульная система скилов

Процедурные инструкции вынесены из глобального контекста в каталог [`.agents/skills/`](.agents/skills/studio-orchestrator/SKILL.md) и подгружаются только на нужном шаге:

- **Мастер-оркестратор:** [`studio-orchestrator`](.agents/skills/studio-orchestrator/SKILL.md) — хранит матрицу пайплайна и протокол взаимодействия.
- **Пять этапных скилов:**
  1. [`studio-stage1-discovery`](.agents/skills/studio-stage1-discovery/SKILL.md) — интервью шефа, ЦА, CJM, User Stories.
  2. [`studio-stage2-ux-concept`](.agents/skills/studio-stage2-ux-concept/SKILL.md) — информационная архитектура, вайрфреймы и арт-концепция.
  3. [`studio-stage3-ui-content`](.agents/skills/studio-stage3-ui-content/SKILL.md) — копирайтинг, графика, дизайн-система и аудит.
  4. [`studio-stage4-tech-dev`](.agents/skills/studio-stage4-tech-dev/SKILL.md) — техническая архитектура, WBS, разработка кода.
  5. [`studio-stage5-qa-deploy`](.agents/skills/studio-stage5-qa-deploy/SKILL.md) — интеграционное тестирование, статический аудит, сборка и Runbook.
- **Дизайн-контур (`stitch-skills`):** [`site-md`](.agents/skills/site-md/SKILL.md), [`taste-design`](.agents/skills/taste-design/SKILL.md), [`design-md`](.agents/skills/design-md/SKILL.md), [`enhance-prompt`](.agents/skills/enhance-prompt/SKILL.md), а также скилы интеграции со Stitch MCP и компонентной базы (`shadcn-ui`, `stitch-react-components`, `stitch-loop`). В этом проекте продемонстрирован **автономный режим (Offline / Code-First Fallback)** без подключения к внешнему Stitch MCP-серверу: конституция и токены ведутся локально в `.stitch/`.

### 2.3. Жёсткие контрольные точки (Quality Gates 0–5)

Харнесс запрещает агентам «проскакивать» к коду сразу после постановки задачи. После завершения каждого этапа выполнение принудительно останавливается:

- **Gate 0 (Скоуп):** согласование платформы (iOS + Android + Web), допущений офлайн-режима и состава демо-выставки до начала аналитики ([`docs/TRACK.md`](docs/TRACK.md)).
- **Gate 1 (Discovery):** утверждение персон, CJM, 12 User Stories и реестра рисков ([`docs/DISCOVERY.md`](docs/DISCOVERY.md)).
- **Gate 2 (UX и концепция):** утверждение карты из 12 экранов, интерактивных low-fidelity вайрфреймов ([`wireframes/index.html`](wireframes/index.html)) и арт-концепции ([`docs/CONCEPT.md`](docs/CONCEPT.md)).
- **Gate 3 (UI и контент):** утверждение текстов ([`docs/COPY.md`](docs/COPY.md)), чистовых HTML-макетов ([`ui/index.html`](ui/index.html)), дизайн-токенов ([`.stitch/DESIGN.md`](.stitch/DESIGN.md)) и расчётного QA-аудита ([`.stitch/QA-UI-AUDIT.md`](.stitch/QA-UI-AUDIT.md)).
- **Gate 4 (Код):** демонстрация типизированного приложения, прошедшего `typecheck`, юнит-тесты ядра, веб-экспорт и проверку в headless-браузере.
- **Gate 5 (Релиз):** интеграционные тесты стора, полный отчёт качества ([`docs/QA-REPORT.md`](docs/QA-REPORT.md)), регламент запуска и публикации ([`docs/RUNBOOK.md`](docs/RUNBOOK.md)) и итоговая документация.

### 2.4. Контрактная разработка и Anti-Slop контроль

Чтобы разные агенты и разные этапы не расходились в деталях, в репозитории зафиксирован **Single Source of Truth**:

- **Продуктовая конституция:** [`.stitch/SITE.md`](.stitch/SITE.md) закрепляет голос бренда, границы v1 (никаких сетевых вызовов, максимум 12 экранов, действие за ≤ 3 тапа) и неизменяемые инварианты.
- **Семантическая дизайн-система:** [`.stitch/DESIGN.md`](.stitch/DESIGN.md) задаёт точные HEX-токены (`#F4F0E6` бумага, `#FBF8F1` слоновая кость, `#1C1A17` графит, `#A85C2B` охра только для графики, `#7E421C` жжёная охра для акцентного текста), шрифтовую пару (`Golos Text` + `JetBrains Mono`), сетку 8 pt и параметры пружинной анимации.
- **Контракты текстов и потоков:** [`docs/COPY.md`](docs/COPY.md) и [`docs/UX.md`](docs/UX.md) исключают импровизацию разработчика в интерфейсных строках и переходах.
- **Контракт архитектуры:** [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) фиксирует типы из `src/types.ts` и границы модулей.

Соблюдение визуальных и текстовых стандартов проверяется автоматически и по чеклисту [`anti-slop-checklist.md`](.agents/skills/studio-stage3-ui-content/resources/anti-slop-checklist.md):

- расчётный контраст по **WCAG AA** (основной текст `15.3:1`, вторичный `8.8:1`, подписи `4.6:1`, статусы загруженности `4.7–5.9:1`, причём янтарь `#96701F` с контрастом `3.98:1` был отловлен и заменён на `#8A6519` ещё на этапе 3);
- минимальная зона нажатия `≥ 44×44 px`, поддержка системного масштабирования текста до 200%, отказ от `ActivityIndicator` в пользу скелетонов;
- **ноль** вхождений `#000000`, `Inter`, `Lorem Ipsum`, AI-штампов («инновационный», «бесшовный»), выдуманных метрик и восклицательных знаков в интерфейсе.

### 2.5. Двухфазное планирование (Plan / Execute) и оркестрация `/swarm`

На Этапах 4 и 5 харнесс переходит от последовательного диалога к параллельной мультиагентной оркестрации по паттерну **Plan / Execute**:

1. **Фаза Plan:** координатор (`[PM]` + `[Lead Dev]`) читает утверждённые артефакты Этапов 1–3, проектирует единые TypeScript-интерфейсы и разрезает работу на изолированные слайсы с **непересекающимся владением файлами**. Ни один воркер не имеет права редактировать чужие модули.
2. **Фаза Execute:** воркеры работают параллельно в едином рабочем пространстве и координируются через общую доску сообщений (`read_board` / `post_message`):
   - **Этап 4 (разработка кода):** `infra` (конфиги и `_layout.tsx`), `core` (`types.ts`, данные, алгоритм маршрута, `visit-store.ts`, юнит-тесты), `ui-kit` (токены, анимация, UI-компоненты, `ExhibitionMap`), `screens-flow` (экраны Э1–Э6), `screens-visit` (экраны Э7–Э12).
   - **Этап 5 (верификация и релиз):** `qa-suite` (интеграционные тесты стора и `docs/QA-REPORT.md`), `release-ops` (`scripts/live-server.mjs`, `eas.json`, `.env.example`, `.gitignore`, скрипты `package.json`, `docs/RUNBOOK.md`), `readme-doc` (`README.md`).
   - **Независимый контроль:** read-only агент `verifier` (`[QA Lead]` + `[Art Director]`) запускает проверки сборки, статического аудита и рендера в headless-браузере, а `monitor` отслеживает простои на доске.

```mermaid
flowchart TD
    B["PDF-бриф и Quality Gates 0-3"] --> P["Координатор: фаза Plan и TypeScript-контракты"]
    P --> Board["Общая доска сообщений роя"]

    subgraph S4["Этап 4: параллельная разработка (непересекающиеся файлы)"]
        W1["infra: конфиги, _layout.tsx, ARCHITECTURE.md"]
        W2["core: types, data, route-engine, visit-store"]
        W3["ui-kit: tokens, UI-компоненты, ExhibitionMap"]
        W4["screens-flow: экраны Э1-Э6"]
        W5["screens-visit: экраны Э7-Э12"]
    end

    P --> W1
    P --> W2
    P --> W3
    P --> W4
    P --> W5

    W1 --> V["verifier (read-only): typecheck, test, web-export, Anti-Slop, Chrome"]
    W2 --> V
    W3 --> V
    W4 --> V
    W5 --> V
    M["monitor: контроль зависаний на доске"] -.-> Board
    V -->|"[done] Gate 4"| S5

    subgraph S5["Этап 5: QA, релизная обвязка и документация"]
        Q1["qa-suite: visit-store.test.ts, QA-REPORT.md"]
        Q2["release-ops: live-server.mjs, eas.json, RUNBOOK.md"]
        Q3["readme-doc: README.md"]
    end

    S5 --> G5["Финальная приёмка шефом (Gate 5)"]
```

---

## 3. Трассируемость этапов и артефактов

Каждое решение в коде прослеживается обратно до утверждённого документа:

| Этап | Скил | Задействованные роли | Контрольная точка | Ключевые артефакты репозитория |
|:---|:---|:---|:---|:---|
| **0. Старт и скоуп** | [`studio-stage1-discovery`](.agents/skills/studio-stage1-discovery/SKILL.md) | `[PM]`, `[QA Lead]` | Gate 0 | [`1 заданеи.pdf`](1%20заданеи.pdf), [`docs/TRACK.md`](docs/TRACK.md) |
| **1. Discovery** | [`studio-stage1-discovery`](.agents/skills/studio-stage1-discovery/SKILL.md) | `[PM]`, `[BA]`, `[QA Lead]` | Gate 1 | [`docs/DISCOVERY.md`](docs/DISCOVERY.md) |
| **2. UX и концепция** | [`studio-stage2-ux-concept`](.agents/skills/studio-stage2-ux-concept/SKILL.md), [`site-md`](.agents/skills/site-md/SKILL.md) | `[UX Analyst]`, `[Art Director]`, `[QA Lead]` | Gate 2 | [`.stitch/SITE.md`](.stitch/SITE.md), [`docs/UX.md`](docs/UX.md), [`wireframes/index.html`](wireframes/index.html), [`docs/CONCEPT.md`](docs/CONCEPT.md) |
| **3. UI и контент** | [`studio-stage3-ui-content`](.agents/skills/studio-stage3-ui-content/SKILL.md), [`taste-design`](.agents/skills/taste-design/SKILL.md) | `[Copywriter]`, `[Graphic Designer]`, `[UI Designer]`, `[QA Lead]` | Gate 3 | [`docs/COPY.md`](docs/COPY.md), [`assets/logo.svg`](assets/logo.svg), [`.stitch/DESIGN.md`](.stitch/DESIGN.md), [`ui/index.html`](ui/index.html), [`.stitch/QA-UI-AUDIT.md`](.stitch/QA-UI-AUDIT.md) |
| **4. Разработка** | [`studio-stage4-tech-dev`](.agents/skills/studio-stage4-tech-dev/SKILL.md) | `[Lead Dev]`, `[Full-Stack Dev]`, `[Art Director]`, `[QA Lead]` | Gate 4 | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`src/`](src/), [`app.json`](app.json), [`tsconfig.json`](tsconfig.json) |
| **5. QA и релиз** | [`studio-stage5-qa-deploy`](.agents/skills/studio-stage5-qa-deploy/SKILL.md) | `[QA Lead]`, `[Full-Stack Dev]`, `[Lead Dev]`, `[PM]` | Gate 5 | [`docs/QA-REPORT.md`](docs/QA-REPORT.md), [`docs/RUNBOOK.md`](docs/RUNBOOK.md), [`scripts/live-server.mjs`](scripts/live-server.mjs), [`eas.json`](eas.json), [`.env.example`](.env.example), [`README.md`](README.md) |

---

## 4. Технологический стек и структура репозитория

### Стек технологий

| Слой | Технологии и версии (из [`package.json`](package.json)) | Назначение |
|:---|:---|:---|
| **Платформа** | React Native `0.88.2`, Expo SDK 58 (`~58.1.3`), React `19.3.0`, `react-native-web ^0.21.4` | Единая кодовая база для iOS, Android и Web |
| **Роутинг** | `expo-router ~58.1.0` (`typedRoutes: true`, `root: ./src/app`) | Файловая навигация стеком без нижнего таб-бара |
| **Язык** | TypeScript `~5.9.3` (`strict: true`, алиас `@/*` -> `src/*`) | Строгие контракты между логикой, стором и экранами |
| **Состояние и персист** | `zustand ^5.1.0`, `@react-native-async-storage/async-storage 2.2.0` | Стор визита и локальное сохранение (с адаптером `localStorage` для Web) |
| **Графика и жесты** | `react-native-svg 15.16.0`, `react-native-gesture-handler ~3.3.0` | Векторная схема 4 залов, иконки, монограмма и 16 силуэтов |
| **Шрифты** | `@expo-google-fonts/golos-text`, `@expo-google-fonts/jetbrains-mono` | Локальные шрифты интерфейса и моноширинные счётчики (`tabular-nums`) |
| **Тесты и веб-сервер** | `tsx ^4.23.16` (`node:test`), Node.js `node:http` | Модульные/интеграционные тесты и zero-dependency SPA-сервер |

### Структура каталогов

```text
.
├── .agents/skills/          # Модульные скилы оркестратора, этапов 1–5 и дизайн-контура
├── .stitch/                 # Конституция, дизайн-система и аудит (SITE.md, DESIGN.md, QA-UI-AUDIT.md)
├── assets/                  # Логотип-монограмма (logo.svg)
├── docs/                    # Продуктовая, UX, UI, архитектурная, QA и релизная документация
│   ├── TRACK.md
│   ├── DISCOVERY.md
│   ├── UX.md
│   ├── CONCEPT.md
│   ├── COPY.md
│   ├── ARCHITECTURE.md
│   ├── QA-REPORT.md
│   └── RUNBOOK.md
├── scripts/
│   └── live-server.mjs      # Zero-dependency Node.js SPA-сервер для dist/ (порт 4173)
├── src/
│   ├── app/                 # Маршруты expo-router (Э1–Э12 и _layout.tsx)
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── catalog.tsx
│   │   ├── exhibition/[id].tsx
│   │   ├── setup/           # time.tsx, interests.tsx, pace.tsx
│   │   ├── route/index.tsx
│   │   ├── work/[id].tsx
│   │   ├── favorites.tsx
│   │   ├── summary.tsx
│   │   └── occupancy.tsx
│   ├── components/
│   │   ├── ui/              # Базовый UI-кит, иконки, BrandMark, WorkSilhouette
│   │   └── map/             # ExhibitionMap.tsx (интерактивный SVG-план залов)
│   ├── data/                # Офлайн-данные выставки и тексты (exhibition.ts, copy.ts)
│   ├── lib/                 # route-engine.ts, route-engine.test.ts, occupancy.ts, storage.ts, motion.ts
│   ├── store/               # visit-store.ts и visit-store.test.ts
│   ├── theme/               # tokens.ts
│   └── types.ts             # Единые доменные типы
├── ui/                      # Эталонные HTML-макеты этапа 3 (index.html, preview.png)
├── wireframes/              # Интерактивные low-fidelity вайрфреймы этапа 2 (index.html)
├── 1 заданеи.pdf            # Исходный бриф-майндмап
├── GEMINI.md                # Правила студии, ролевая модель и Quality Gates
├── app.json                 # Конфигурация Expo (scheme: "forma")
├── babel.config.js          # Конфигурация Babel
├── eas.json                 # Профили EAS Build (development, preview, production)
├── expo-env.d.ts            # Типы Expo Router
├── package.json             # Зависимости и npm-скрипты
├── tsconfig.json            # Конфигурация TypeScript
├── .env.example             # Шаблон локальных переменных окружения (без секретов)
├── .gitignore               # Исключения Git
└── README.md                # Документация проекта и AI Agent Harness
```

---

## 5. Быстрый старт и проверка

### Системные требования

- **Node.js** версии `20+`
- **npm** версии `10+`
- **Git** и опционально **EAS CLI** (`npx eas-cli`) для мобильных сборок

> **Примечание для Windows PowerShell:** при активной политике выполнения `Restricted` система блокирует запуск `npm.ps1` и `npx.ps1`. В этом случае выполняйте команды через `cmd /c`, например `cmd /c "npm install"`.

### Установка, проверка типов и автотесты

```bash
npm install
npm run typecheck
npm test
```

На Windows PowerShell:

```powershell
cmd /c "npm install"
cmd /c "npm run typecheck"
cmd /c "npm test"
```

### Сборка веб-версии и запуск локального сервера

```bash
npm run build:web
npm run serve
```

После сборки в каталог `dist/` скрипт [`scripts/live-server.mjs`](scripts/live-server.mjs) поднимает локальный SPA-сервер по адресу `http://localhost:4173` (проверка готовности доступна на `GET /health`).

### Режим разработки (Dev Server)

```bash
npx expo start --web
```

На Windows PowerShell:

```powershell
cmd /c "npx expo start --web"
```

### Сборка мобильных версий (EAS Build)

Конфигурация описана в [`eas.json`](eas.json) (профили `development`, `preview` с `android.buildType: "apk"` и `production` для iOS/Android). Переменные окружения описаны в [`.env.example`](.env.example), секреты в версии v1 не требуются. Подробные команды сборки и отправки в TestFlight приведены в [`docs/RUNBOOK.md`](docs/RUNBOOK.md).

```bash
npx eas-cli login
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile production --platform ios
```

---

## 6. Публикация в свой GitHub-репозиторий

При переносе проекта в виде архива на другой компьютер выполните публикацию с чистого листа:

1. Распакуйте архив в целевую папку и убедитесь, что [`.gitignore`](.gitignore) исключает `node_modules/`, `dist/`, `.expo/`, `.env`, `.env.local` и `*.zip`.
2. Инициализируйте репозиторий и задайте локальный профиль автора:

```bash
cd path/to/gid-po-vystavke
git init -b main
git config user.name "Ваше Имя"
git config user.email "your-account@example.com"
```

3. Проиндексируйте файлы, проверьте список через `git status` и создайте первый коммит:

```bash
git add .
git status
git commit -m "chore: initial release of exhibition guide (v0.1.0)"
```

4. Создайте пустой репозиторий на GitHub (без автоматического `README` и `.gitignore`), привяжите его и отправьте код:

```bash
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

После отправки команда `git status` должна показывать чистое рабочее дерево (`nothing to commit, working tree clean`).
