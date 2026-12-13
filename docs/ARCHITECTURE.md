# Архитектура приложения «Гид по выставке» (v1)

**Автор:** [Lead Dev] · **Статус:** утверждено и реализовано · **Конституция:** [.stitch/SITE.md](../.stitch/SITE.md)

Я спроектировала архитектуру приложения как полностью автономный (offline-first) мобильный и веб-клиент без бэкенда. Вся логика маршрутизации, контент выставки «Тишина форм», схема залов и расчёт загруженности работают локально на устройстве, а прогресс визита сохраняется после каждого действия.

---

## 1. Стек технологий и обоснование

| Слой | Выбор | Обоснование |
|:---|:---|:---|
| **Платформа** | React Native + Expo SDK 58 (`~58.1.3`) | Единая кодовая база под iOS, Android и Web с предсказуемым тулингом и нативной навигацией без ручной настройки Xcode/Gradle. |
| **Навигация** | `expo-router` (`~58.1.0`) | Файловый роутинг из `src/app/` с типизированными маршрутами (`typedRoutes: true`), нативным стеком и без нижнего таб-бара. |
| **Язык** | TypeScript (`~5.9.3`, `strict: true`) | Строгая типизация контрактов между ядром маршрутизации, стором и UI-экранами. |
| **Состояние и персист** | Zustand (`^5.1.0`) + `@react-native-async-storage/async-storage` | Лёгкий стор без шаблонного кода, точечные подписки в компонентах и надёжный асинхронный персист (с безопасным fallback на `localStorage` для Web). Это упрощает запуск в Expo Go и браузере по сравнению с нативным MMKV. |
| **Графика и карта** | `react-native-svg` + `react-native-gesture-handler` | Векторный план 4 залов, интерактивные точки маршрута, линейные иконки и 16 силуэтов экспонатов рисуются чётко при любом DPI и не зависят от сети. |
| **Типографика** | `@expo-google-fonts/golos-text` + `@expo-google-fonts/jetbrains-mono` | Локальная поставка кириллического UI-шрифта и моноширинного шрифта для номеров работ и счётчиков времени. |
| **Тестирование ядра** | `tsx --test` + `node:test` + `node:assert/strict` | Мгновенный прогон юнит-тестов алгоритма маршрута и провайдера загруженности без поднятия нативного раннера. |

---

## 2. Структура каталогов

```text
.
├── .stitch/                 # Конституция, дизайн-система и QA-аудит (SITE.md, DESIGN.md, QA-UI-AUDIT.md)
├── docs/                    # Документация этапов Discovery, UX, Concept, Copy и Architecture
├── assets/                  # Статические ассеты бренда (logo.svg)
├── src/
│   ├── app/                 # Маршруты expo-router (root: ./src/app)
│   │   ├── _layout.tsx      # Корневой стек, шрифты, гидратация стора, StatusBar
│   │   ├── index.tsx        # Э1. Старт и «Продолжить визит»
│   │   ├── catalog.tsx      # Э2. Каталог выставок
│   │   ├── exhibition/[id].tsx # Э3. Страница выставки
│   │   ├── setup/           # Э4–Э6. Мастер настройки: time.tsx, interests.tsx, pace.tsx
│   │   ├── route/index.tsx  # Э7–Э8. Маршрут (карта ⇄ список)
│   │   ├── work/[id].tsx    # Э9. Карточка экспоната
│   │   ├── favorites.tsx    # Э10. Избранное
│   │   ├── summary.tsx      # Э11. Итог посещения
│   │   └── occupancy.tsx    # Э12. Загруженность залов и альтернативный маршрут
│   ├── data/                # Офлайн-данные: exhibition.ts (выставки, залы, 16 работ) и copy.ts
│   ├── lib/                 # Чистая бизнес-логика и адаптеры:
│   │   ├── route-engine.ts  # Детерминированный построитель и редактор маршрута
│   │   ├── route-engine.test.ts # Юнит-тесты алгоритма маршрута и загруженности
│   │   ├── occupancy.ts     # Интерфейс OccupancyProvider и локальная детерминированная кривая
│   │   ├── storage.ts       # Адаптер AsyncStorage / localStorage с явным пробросом ошибок записи
│   │   └── motion.ts        # Параметры анимаций и хук useReducedMotion
│   ├── store/               # Zustand-стор визита (visit-store.ts) и вычисляемые селекторы
│   ├── theme/               # Токены дизайн-системы (tokens.ts)
│   ├── components/          # Переиспользуемые компоненты:
│   │   ├── ui/              # Button, Card, Chip, Header, ProgressBar, SegmentedControl, BottomSheet, Skeleton, StateView, Icons, BrandMark, WorkSilhouette
│   │   └── map/             # ExhibitionMap.tsx (интерактивный SVG-план 4 залов)
│   └── types.ts             # Единые доменные типы и контракты
├── app.json                 # Конфигурация Expo (scheme: "forma", expo-router root: "./src/app")
├── babel.config.js          # Конфигурация Babel (babel-preset-expo)
├── expo-env.d.ts            # Типы Expo Router
├── package.json             # Зависимости и npm-скрипты
└── tsconfig.json            # Строгая конфигурация TypeScript со ссылкой @/* -> src/*
```

---

## 3. Схема данных и ключевые контракты

Все базовые типы зафиксированы в `src/types.ts`:

### `Hall` (зал выставки)
- `id: string` — идентификатор (`h1`..`h4`)
- `number: number` — порядковый номер зала (`1`..`4`)
- `name: string` — название зала
- `character: string` — краткая характеристика пространства
- `description: string` — развёрнутое описание зала

### `Work` (экспонат)
- `id: string` — идентификатор (`w1`..`w16`)
- `number: number` — номер работы в экспозиции (`1`..`16`)
- `title`, `author`, `year`, `material`, `text` — паспорт и текст карточки
- `hallId: string` — привязка к залу (`h1`..`h4`)
- `interests: InterestId[]` — теги тем (`sculpture | light | sound | text | interactive | history`)
- `highlight?: boolean` — ключевые работы выставки (`w1`, `w5`, `w16`)
- `mapX: number`, `mapY: number` — координаты на SVG-схеме `340×300`

### `PlannedRoute` (построенный маршрут)
- `stops: RouteStop[]` — упорядоченный список точек `{ workId, minutes, hallId }`
- `totalMinutes: number` — суммарное расчётное время маршрута с учётом переходов между залами
- `perWorkMinutes: number` — базовое время на одну работу согласно выбранному темпу (`fast: 2`, `calm: 4`, `deep: 7`)
- `hallCount: number` — количество задействованных залов
- `isAlternative?: boolean` — флаг перестроенного маршрута в обход переполненных залов

### `OccupancyProvider` (абстракция датчиков загруженности)
- `getHallOccupancy(hallId: string, at?: Date): OccupancySnapshot` — возвращает `{ hallId, value, level }` (`free` / `busy` / `full`)
- `getAllOccupancy(at?: Date): Record<string, OccupancySnapshot>` — снимок всех залов
- В v1 реализован `LocalOccupancyProvider` с детерминированной кривой; в следующих версиях подменяется сетевым провайдером без изменений в UI.

### `PersistedVisitState` (сохраняемое состояние визита)
- `version: 1`
- `exhibitionId: string`
- `settings: VisitSettings` (`minutes: 30 | 60 | 90 | 120`, `interests: InterestId[]`, `pace: PaceId`)
- `route: PlannedRoute | null`
- `completedWorkIds: string[]`, `skippedWorkIds: string[]`, `unavailableWorkIds: string[]`, `favoriteWorkIds: string[]`
- `routeViewMode: 'map' | 'list'`
- `visitStarted: boolean`, `visitFinished: boolean`
- `updatedAt: number`

---

## 4. Декомпозиция модулей (WBS)

1. **Инфраструктура и конфигурация (`infra`):** очистка устаревших артефактов, настройка `package.json`, `app.json`, `tsconfig.json`, `babel.config.js`, `expo-env.d.ts`, корневого `src/app/_layout.tsx` (шрифты, гидратация с таймаутом 400 мс, `SafeAreaProvider`, `GestureHandlerRootView`).
2. **Ядро и данные (`core`):** контракты `src/types.ts`, контент `src/data/*`, детерминированная загруженность `src/lib/occupancy.ts`, алгоритм маршрута и юнит-тесты `src/lib/route-engine*.ts`, персист `src/lib/storage.ts`, Zustand-стор `src/store/visit-store.ts`.
3. **Дизайн-система и карта (`ui-kit`):** токены `src/theme/tokens.ts`, анимации `src/lib/motion.ts`, базовые UI-компоненты `src/components/ui/*`, векторные иконки и 16 силуэтов, интерактивный SVG-план `src/components/map/ExhibitionMap.tsx`.
4. **Поток входа и настройки (`screens-flow`):** экраны Э1–Э6 (`index.tsx`, `catalog.tsx`, `exhibition/[id].tsx`, `setup/*`) со скелетонами загрузки и валидацией пустых интересов.
5. **Поток прохождения и итогов (`screens-visit`):** экраны Э7–Э12 (`route/index.tsx`, `work/[id].tsx`, `favorites.tsx`, `summary.tsx`, `occupancy.tsx`) с автообновлением загруженности раз в 30 секунд и обработкой ошибок сохранения.

---

## 5. Инструкция локального запуска

> **Примечание для Windows PowerShell:** политика выполнения скриптов может блокировать `npm.ps1` и `npx.ps1`, поэтому команды рекомендуется запускать через `cmd /c "..."`.

1. **Установка зависимостей:**
   ```bat
   cmd /c "npm install"
   ```
2. **Проверка типов TypeScript:**
   ```bat
   cmd /c "npm run typecheck"
   ```
3. **Запуск юнит-тестов алгоритма маршрута:**
   ```bat
   cmd /c "npm test"
   ```
4. **Запуск веб-версии в режиме разработки:**
   ```bat
   cmd /c "npx expo start --web"
   ```
5. **Сборка статического веб-бандла (папка `dist/`):**
   ```bat
   cmd /c "npx expo export --platform web"
   ```
