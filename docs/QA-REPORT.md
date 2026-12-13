# Итоговый отчёт QA (Этап 5: тестирование и аудит перед релизом)

**Дата:** 13.12.2026 · **Роль:** `[QA Lead]` · **Этап:** `studio-stage5-qa-deploy`
**Объект проверки:** приложение «Гид по выставке» («Тишина форм», музей «Форма»), автотесты `src/lib/route-engine.test.ts` и `src/store/visit-store.test.ts`, статический аудит `src/`, `docs/`, `.stitch/` и корневых конфигураций.

---

## 1. Сводный вердикт

**Релизный статус: ГОТОВО К СДАЧЕ И ПУБЛИКАЦИИ НА GITHUB.**

Я провела интеграционное тестирование стора и алгоритма маршрутизации, проверку строгой типизации TypeScript, а также полный статический аудит кодовой базы, документации, дизайн-системы, доступности и безопасности.

| Категория проверки | Область | Результат |
|:---|:---|:---|
| Проверка типов (`npm run typecheck`) | Весь проект (`tsconfig.json`, `strict: true`) | **0 ошибок** (код возврата 0) |
| Автотесты (`route-engine.test.ts` + `visit-store.test.ts`) | Алгоритм, стор, CJM, сбой записи, `copy.ts` | **11 / 11 пройдено**, 0 упало, 0 пропущено |
| Anti-Slop аудит | 55 файлов (`src/`, `docs/`, `.stitch/`, корень) | **Нарушений в продукте нет** (0 `#000000`, 0 `Inter`, 0 `ActivityIndicator`, 0 `Lorem`, 0 AI-штампов, 0 восклицательных знаков в строках `src/`) |
| Безопасность и приватность (GitHub-ready) | Секреты, `.env`, локальные пути, сеть | **Нарушений нет** (0 секретов, 0 персональных путей, 0 сетевых вызовов) |
| Доступность и адаптив | `src/components/`, `src/app/` | **Соответствует** (тач-зоны ≥ 44 px, `minHeight` на текстовых блоках, `#A85C2B` не используется для текста) |
| Дефекты | Blocker / Major / Minor | **0 Blocker · 0 Major · 3 Minor** |

---

## 2. Результаты автотестов и проверки типов

### 2.1. Команды запуска и итоги

- `cmd /c "npm run typecheck"` (`tsc --noEmit`) — завершена с кодом `0`, ошибок нет.
- `cmd /c "npx tsx --test src/lib/route-engine.test.ts src/store/visit-store.test.ts"` — завершена с кодом `0`, **11 из 11 тестов пройдено** за `550.9 мс`.

### 2.2. Покрытие модульных тестов алгоритма (`src/lib/route-engine.test.ts` — 6/6)

| № | Тест-кейс | Что проверено | Статус |
|:-:|:---|:---|:---:|
| 1 | US-03: 60 минут + Скульптура + Свет + спокойный темп | 10–14 остановок, 54–66 минут, `perWorkMinutes === 4`, старт в `h1`, покрытие обеих категорий | Пройден |
| 2 | Лимиты времени (30 мин vs 120 мин) | 30 минут укладывается в ≤ 30 мин (4–7 работ), 120 минут вмещает все 16 работ | Пройден |
| 3 | Пустые интересы | `buildRoute` и `estimateRoutePreview` возвращают 0 остановок и 0 минут | Пройден |
| 4 | QA Q3: `buildAlternativeRoute` | Пройденные работы остаются на прежних позициях, будущие обходят переполненный `h3`, повторный вызов меняет вариант | Пройден |
| 5 | US-09 и С3 | `addWorkToRoute` (без дублей), `removeWorkFromRoute`, исключение `unavailableWorkIds` (`w1`, `w5`) | Пройден |
| 6 | Детерминированность `occupancyAt` и `buildRoute` | Одинаковые результаты для фиксированного `Date`, метки и цвета (`#5A6E4F`, `#8A6519`, `#94452F`) | Пройден |

### 2.3. Покрытие интеграционных тестов стора и текстов (`src/store/visit-store.test.ts` — 5/5)

Для изоляции в среде Node.js в тесте подключён детерминированный `MockWebStorage` через `globalThis.window.localStorage` (прод-код `src/lib/storage.ts` и `@react-native-async-storage/async-storage` работают в тесте без модификации исходников).

| № | Тест-кейс | Что проверено | Статус |
|:-:|:---|:---|:---:|
| 1 | Дефолты стора, гидратация и QA Q1 (`hasActiveVisit`) | Начальные дефолты (`minutes: 60`, все 6 интересов, `pace: 'calm'`, `hydrated: false`); гидратация из пустого хранилища; отсеивание битого визита с `stops: []` (Q1); восстановление валидного визита; сброс `hasActiveVisit` в `false` после `finishVisit` | Пройден |
| 2 | Полный цикл CJM | `setMinutes` / `clearInterests` / `toggleInterest` / `setPace` → `buildAndStartRoute` → `markCompleted` → `skipWork` (и игнор пропуска уже пройденной работы) → `toggleFavorite` → `addWork` / `removeWork` → `applyAlternativeRoute` (Q3: пройденные сохранены на местах) → `markWorkUnavailable` (С3: работа удалена из маршрута и исключена из `getNextStop`) → `finishVisit` → `getVisitedHallCount`, `getElapsedMinutes`, `resetVisit`, `selectAllInterests` | Пройден |
| 3 | Сбой сохранения и восстановление | Исключение при записи в `localStorage` выставляет `storageError` без потери in-memory состояния; успешный `retryPersist()` записывает JSON и сбрасывает `storageError` в `null` | Пройден |
| 4 | Проверка `src/data/copy.ts` | `getProgressSummaryCopy` во всех 5 диапазонах (`0`, `1–3`, `4–8`, `9–11`, `12`, плюс ветки `15/15` и `16/16`); склонения `formatMinutes`, `formatWorks`, `formatHalls`; отсутствие восклицательного знака во всех строках `INTEREST_COPY`, `PACE_COPY`, `SCREEN_COPY` и `getProgressSummaryCopy` | Пройден |
| 5 | QA Q10 и `refreshOccupancy` | Переключение `routeViewMode` (`'map'` ↔ `'list'`) сохраняется и восстанавливается после повторной гидратации; `refreshOccupancy(date)` детерминированно обновляет `occupancy` и `occupancyUpdatedAt` | Пройден |

---

## 3. Матрица покрытия User Stories (`US-01`..`US-12`)

Источники: `docs/DISCOVERY.md`, `.stitch/SITE.md`, экраны `src/app/*`, логика `src/lib/*` и `src/store/visit-store.ts`.

| ID | Приоритет | Требование | Реализация в коде | Проверка | Статус |
|:---|:---|:---|:---|:---|:---:|
| US-01 | Must | Найти выставку и прочитать описание | `src/app/catalog.tsx`, `src/app/exhibition/[id].tsx`, `EXHIBITIONS` | Экранный аудит, typecheck | Покрыто |
| US-02 | Must | Указать время, интересы и темп с дефолтами (60, все, calm) | `src/app/setup/time.tsx`, `interests.tsx`, `pace.tsx`, `visit-store.ts` | `visit-store.test.ts` (#1, #2) | Покрыто |
| US-03 | Must | Построить персональный маршрут | `buildRoute`, `buildAndStartRoute` | `route-engine.test.ts` (#1–#3), `visit-store.test.ts` (#2) | Покрыто |
| US-04 | Must | Видеть, где я и что дальше | `src/app/route/index.tsx`, `ExhibitionMap.tsx`, `getNextStop` | Аудит UI, `visit-store.test.ts` (#2) | Покрыто |
| US-05 | Must | Карточка экспоната с полным описанием и действиями | `src/app/work/[id].tsx`, `WorkSilhouette.tsx`, `WORKS` (16 работ) | Аудит кода и текстов | Покрыто |
| US-06 | Must | Отмечать просмотренное и сохранять прогресс | `markCompleted`, `ProgressBar`, `defaultVisitStorage` | `visit-store.test.ts` (#1, #2) | Покрыто |
| US-07 | Must | Сохранять экспонаты в избранное | `toggleFavorite`, `src/app/work/[id].tsx` | `visit-store.test.ts` (#2) | Покрыто |
| US-08 | Should | Альтернативный маршрут при толпе в зале | `src/app/occupancy.tsx`, `buildAlternativeRoute`, `applyAlternativeRoute` | `route-engine.test.ts` (#4), `visit-store.test.ts` (#2) | Покрыто |
| US-09 | Should | Добавить или убрать работу на ходу | `addWork`, `removeWork`, модальное окно добавления в `route/index.tsx` | `route-engine.test.ts` (#5), `visit-store.test.ts` (#2) | Покрыто |
| US-10 | Must | Завершить посещение и увидеть итог | `finishVisit`, `src/app/summary.tsx`, `getProgressSummaryCopy` | `visit-store.test.ts` (#1, #2, #4) | Покрыто (см. M-01) |
| US-11 | Should | Открыть сохранённые работы позже | `src/app/favorites.tsx`, персистенция `favoriteWorkIds` | `visit-store.test.ts` (#1, #2) | Покрыто |
| US-12 | Could | Пропустить зал целиком | Осознанно вынесено в Low Priority после пилота в `.stitch/SITE.md` (раздел 5); в v1 доступен пропуск работы (`skipWork`) и обход переполненного зала (`applyAlternativeRoute`) | Сверка с `.stitch/SITE.md` | Вынесено за скоуп v1 (см. M-02) |

---

## 4. Матрица покрытия UX-находок (`Q1`–`Q10`) и состояний (`С1`–`С3`)

Источники: `docs/UX.md` (разделы 5 и 7), `src/store/visit-store.ts`, `src/app/*`.

| Код | Требование / риск | Реализация | Проверка | Статус |
|:---|:---|:---|:---|:---:|
| Q1 | Карточка «Продолжить визит» не рендерится при пустых/битых данных и после завершения | `hasActiveVisit` + валидация `stops.length > 0` в `hydrate()` и `src/app/index.tsx` | `visit-store.test.ts` (#1) | Закрыто |
| Q2 | Единая зона главного CTA при переключении Карта ↔ Список | Нижний лист / футер со сквозным целевым действием в `src/app/route/index.tsx` | Статический аудит `route/index.tsx` | Закрыто |
| Q3 | Альтернативный маршрут не сбрасывает пройденные работы | `fixedPrefix` в `buildAlternativeRoute`, сохранение `completedWorkIds` | `route-engine.test.ts` (#4), `visit-store.test.ts` (#2) | Закрыто |
| Q4 | «Завершить» до первой просмотренной работы ведёт на диалог «Визит не начат» | Ветвление `hasAnyCompleted` с `ConfirmModal` в `src/app/route/index.tsx` | Аудит `route/index.tsx` | Закрыто |
| Q5 | Выход из избранного не является тупиком | Кнопки «К маршруту» / «К каталогу» + кнопка «Назад» в `src/app/favorites.tsx` | Аудит `favorites.tsx` | Закрыто |
| Q6 | Кастомная шапка не блокирует системный свайп назад | Нативный `Stack` с `gestureEnabled: true` в `src/app/_layout.tsx` | Аудит `_layout.tsx` | Закрыто |
| Q7 | Обновление загруженности каждые 30 сек без скачков вёрстки | `minHeight: 76` на строках залов в `src/app/occupancy.tsx` | Аудит `occupancy.tsx` | Закрыто |
| Q8 | Прогресс и загруженность не зависят только от цвета | Текстовые метки «N из M», `свободно` / `плотно` / `переполнено` + `%`, галочки в `Chip` | Аудит `ProgressBar.tsx`, `occupancy.tsx`, `Chip.tsx` | Закрыто |
| Q9 | Крупные зоны нажатия при низкой плотности | Все интерактивные элементы ≥ 44 px, без лишних промежуточных шагов | Аудит `src/components/ui/*`, `src/app/*` | Закрыто |
| Q10 | Сохранение выбранного режима `Карта / Список` | `routeViewMode` в `VisitStore` и `PersistedVisitState` | `visit-store.test.ts` (#5) | Закрыто |
| С1 | Загрузка без спиннеров | `Skeleton` с пульсацией opacity и fallback 400 мс в `_layout.tsx` / `index.tsx` | Аудит `Skeleton.tsx`, `_layout.tsx` | Закрыто |
| С2 | Осмысленные пустые состояния | `EmptyState` при 0 интересах, пустом избранном и отсутствии маршрута | Аудит `interests.tsx`, `favorites.tsx`, `route/index.tsx` | Закрыто |
| С3 + Storage | Экспонат на реставрации и сбой сохранения | `markWorkUnavailable` + экран-заглушка в `work/[id].tsx`; `storageError` + `InlineError` + `retryPersist` | `visit-store.test.ts` (#2, #3) | Закрыто |

---

## 5. Результаты статического аудита (Anti-Slop, Security, Accessibility)

Аудит выполнен программно по всем **55** текстовым файлам проекта (`src/`: 36, `docs/`: 7, `.stitch/`: 3, корневые конфиги и документация: 9).

### 5.1. Anti-Slop аудит (`.agents/skills/studio-stage3-ui-content/resources/anti-slop-checklist.md` и `.stitch/DESIGN.md`)

- **Чистый чёрный `#000000` / `#000`:** в `src/` — **0 вхождений**. (В `docs/CONCEPT.md`, `.stitch/DESIGN.md`, `.stitch/QA-UI-AUDIT.md`, `README.md` упоминается исключительно в формулировках запрета.)
- **Шрифт `Inter`:** в `src/` — **0 вхождений** (подключены `GolosText` и `JetBrainsMono`).
- **Спиннеры `ActivityIndicator`:** в `src/` — **0 вхождений** (используются `Skeleton` и статичные точки в `Button`).
- **Рыба `Lorem` / `Ipsum`:** в `src/` — **0 вхождений** (упоминается только в описании правил в документации).
- **Восклицательные знаки в пользовательских строках `src/`:** **0 вхождений** (подтверждено и статическим сканером, и автотестом `visit-store.test.ts`).
- **AI-штампы и фейковые метрики (`Elevate`, `Seamless`, `Scroll to explore`, `99.99%`, `John Doe` и т.п.):** в `src/` — **0 вхождений**.
- **Использование цвета акцента `#A85C2B` (`colors.accent`):** в `src/` определён в `src/theme/tokens.ts` и применяется **только для графики** (рамки, точки, полосы прогресса, контуры SVG в `ExhibitionMap.tsx` и `BrandMark.tsx`). Весь акцентный текст использует `colors.accentStrong` (`#7E421C`) с расчётным контрастом `7.4:1`.

### 5.2. Безопасность и приватность перед публикацией на GitHub

- **Секреты и токены (`sk-...`, `AIza...`, `ghp_...`, `AKIA...`, приватные ключи):** **0 вхождений** по всем 55 файлам.
- **Персональные и локальные абсолютные пути (`C:\Users`, системные имена пользователей, локальные пути диска):** **0 вхождений** по всем 55 файлам.
- **Файлы окружения:** `.env` и `.env.local` в проекте отсутствуют и явно внесены в `.gitignore` вместе с `node_modules/`, `.expo/`, `dist/`, `web-build/`, `*.zip`, `*.log`. Присутствует безопасный шаблон `.env.example` без секретов.
- **Сетевые вызовы (`fetch`, `axios`, `XMLHttpRequest`, `WebSocket`):** **0 вхождений** в `src/` — архитектура полностью соответствует требованию офлайн-first.

### 5.3. Доступность (Accessibility) и адаптив

- **Семантика для скринридеров:** `accessibilityRole` используется в 17 компонентах/экранах `src/`, `accessibilityLabel` — в 18, `accessibilityState` (`selected`, `disabled`, `busy`) — в `Button`, `Chip`, `SegmentedControl`, `work/[id].tsx`, `time.tsx`, `pace.tsx`.
- **Тач-зоны ≥ 44 px:** кнопки в `Button.tsx` (`minHeight: 52` / `44`), чипы в `Chip.tsx` (`minHeight: 44`), сегменты в `SegmentedControl.tsx` (`minHeight: 44`), кнопка «Назад» в `Header.tsx` (`minHeight: 44`), иконки действий в шапках (`44 × 44`), строки списка маршрута (`minHeight: 56`), плитки времени (`minHeight: 72`), карточки темпа и залов (`minHeight: 76`).
- **Масштабирование шрифтов и отсутствие обрезки:** жёсткий `height: 44` в `src/` задан только для квадратных иконочных кнопок без текста; все текстовые контейнеры используют `minHeight` и `ScrollView` с `flexGrow: 1`, что исключает обрезку текста при увеличении системного шрифта до 200%.

---

## 6. Таблица дефектов и наблюдений

Критических (`Blocker`) и значительных (`Major`) дефектов не обнаружено. Ниже зафиксированы три незначительных наблюдения (`Minor`), не блокирующих релиз и публикацию.

| ID | Severity | Локация | Описание | Рекомендация / статус |
|:---|:---|:---|:---|:---|
| M-01 | Minor | `src/app/summary.tsx` | В критериях приёмки US-10 (`docs/DISCOVERY.md`) упоминалось «число и процент». На экране итога отображаются крупный счётчик `N из M` и визуальный `ProgressBar` без числового `%` (согласно чистовому контракту `docs/UX.md` и `docs/COPY.md`). | Оставить как есть по согласованному дизайн-контракту Этапа 3; при необходимости процент можно добавить в подпись позже. |
| M-02 | Minor | `.stitch/SITE.md`, `src/app/occupancy.tsx` | История US-12 («Пропустить зал целиком», приоритет `Could`) перенесена в Low Priority после пилота (`.stitch/SITE.md`), поэтому отдельной кнопки исключения зала в v1 нет (используется обход переполненных залов через «Альтернативный маршрут»). | Запланировано в бэклоге v1.1 после пилота. |
| M-03 | Minor | `src/app/route/index.tsx` (строка 531) | Фон-подложка модального окна добавления работы (`<Pressable style={StyleSheet.absoluteFill} ...>`) имеет `accessibilityLabel="Закрыть список работ"`, но не задаёт `accessibilityRole="button"` (при этом рядом в шапке модального окна есть явная кнопка «Закрыть» с `accessibilityRole="button"`). | Косметическое улучшение для следующей итерации a11y-полировки; не мешает работе и закрытию модалки с клавиатуры/скринридера. |
