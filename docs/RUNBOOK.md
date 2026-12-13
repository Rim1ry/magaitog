# Руководство по запуску, сборке и публикации (RUNBOOK)

> **`[Lead Dev]`**: Я подготовила единый операционный регламент для запуска веб-сборки, прогона проверок, сборки мобильных пакетов через EAS Build и чистого переноса проекта в новый GitHub-репозиторий.
>
> **`[PM]`**: Инструкция рассчитана на воспроизводимый запуск «с чистого листа» после распаковки архива на другом компьютере. Версия v1 полностью офлайн, поэтому настройка внешних серверов и секретов не требуется.

---

## 1. Системные требования

- **Node.js:** версия `20+` (проверено на `v26.12.1`)
- **npm:** версия `10+` (поставляется вместе с Node.js)
- **Git:** для публикации и сопровождения репозитория
- **Expo / EAS CLI (опционально, для мобильных сборок):** устанавливается глобально (`npm install -g eas-cli`) или вызывается через `npx eas-cli`

Переменные окружения описаны в файле [.env.example](../.env.example). В версии v1 секреты не используются; по умолчанию локальный сервер слушает `127.0.0.1:4173`, а расчёт загруженности работает в режиме `EXPO_PUBLIC_OCCUPANCY_MODE=local`.

---

## 2. Примечание для Windows PowerShell

На Windows с включённой политикой `Restricted` выполнение скриптов `npm.ps1` и `npx.ps1` в PowerShell может блокироваться ошибкой `UnauthorizedAccess`. Чтобы запускать команды без изменения глобальных политик безопасности системы, оборачивайте их в `cmd /c`:

```powershell
cmd /c "npm install"
cmd /c "npm run typecheck"
cmd /c "npm test"
cmd /c "npm run build:web"
cmd /c "npm run serve"
```

На macOS и Linux все команды выполняются напрямую без префикса `cmd /c`.

---

## 3. Быстрый локальный запуск

### 3.1. Установка зависимостей и проверка качества

```bash
npm install
npm run typecheck
npm test
```

- `npm run typecheck` — запускает строгую проверку TypeScript (`tsc --noEmit`).
- `npm test` — запускает модульные тесты движка маршрутизации и хранилища визита (`src/lib/route-engine.test.ts` и `src/store/visit-store.test.ts`).

### 3.2. Сборка и локальный SPA Live Server (продакшн-режим веба)

```bash
npm run build:web
npm run serve
```

1. `npm run build:web` выполняет `expo export --platform web` и собирает статический бандл в каталог `dist/`.
2. `npm run serve` запускает zero-dependency сервер [`scripts/live-server.mjs`](../scripts/live-server.mjs) (использует только встроенные модули `node:http`, `node:fs`, `node:path`).
3. После старта сервер выводит в консоль:

   ```text
   Live server listening at http://localhost:4173
   ```

4. Доступные маршруты и эндпоинты:
   - Приложение: `http://localhost:4173` (поддерживаются все клиентские маршруты Expo Router: `/catalog`, `/exhibition/...`, `/setup/...`, `/route`, `/work/...`, `/favorites`, `/summary`, `/occupancy` с защитой от path traversal и заголовком `Cache-Control: no-store`).
   - Проверка здоровья: `GET http://localhost:4173/health` -> `200 {"status":"ok"}`.
   - Если папка `dist/` ещё не собрана, сервер вернёт `503` с напоминанием выполнить `npm run build:web`.

### 3.3. Режим разработки (Dev Server)

Для горячей перезагрузки во время разработки:

```bash
npx expo start --web
```

На Windows PowerShell:

```powershell
cmd /c "npx expo start --web"
```

---

## 4. Сборка мобильных версий через EAS Build

Конфигурация сборки описана в [`eas.json`](../eas.json), идентификаторы приложения — в [`app.json`](../app.json) (`bundleIdentifier` и `package`: `museum.forma.guide`).

### 4.1. Первичная подготовка

```bash
npx eas-cli login
npx eas-cli build:configure
```

### 4.2. Профили сборки

- **Development (dev-клиент для отладки на устройстве/симуляторе):**

  ```bash
  npx eas-cli build --profile development --platform all
  ```

- **Preview (Android APK для прямой установки на тестовые устройства):**

  ```bash
  npx eas-cli build --profile preview --platform android
  ```

  Профиль `preview` настроен с `android.buildType: "apk"` и `distribution: "internal"`.

- **Production (публикация в Google Play и App Store / TestFlight):**

  ```bash
  npx eas-cli build --profile production --platform ios
  npx eas-cli build --profile production --platform android
  ```

  Для отправки iOS-сборки в TestFlight после завершения билда:

  ```bash
  npx eas-cli submit --platform ios --latest
  ```

---

## 5. Перенос архива на другой ПК и публикация в новый GitHub-репозиторий

> **`[PM]`**: Перед публикацией убедитесь, что в рабочий каталог не попали локальные архивы (`*.zip`), файлы окружения (`.env`, `.env.local`) и сборочные артефакты (`node_modules/`, `dist/`, `.expo/`) — все они уже исключены в [`.gitignore`](../.gitignore).

### Шаг 1. Распаковка и проверка чистоты рабочего дерева

Распакуйте архив в новую папку (без `node_modules/` и `dist/`, либо они будут проигнорированы Git) и перейдите в неё:

```bash
cd path/to/gid-po-vystavke
git init -b main
git status
```

Убедитесь, что в выводе `git status` нет секретов, файлов `.env*`, архивов `*.zip`, каталогов `node_modules/` и `dist/`.

### Шаг 2. Локальная привязка автора Git (под новый аккаунт)

```bash
git config user.name "Ваше Имя"
git config user.email "your-new-account@example.com"
```

### Шаг 3. Первый коммит и проверка

```bash
git add .
git status
git commit -m "chore: initial release of exhibition guide (v0.1.0)"
```

При необходимости перед отправкой установите зависимости и прогоните проверки (`npm install`, `npm run typecheck`, `npm test`, `npm run build:web`).

### Шаг 4. Создание нового репозитория на GitHub и отправка кода

1. Создайте новый пустой репозиторий на GitHub (без автоматического создания `README`, `.gitignore` и лицензии).
2. Привяжите удалённый репозиторий и выполните `push` (по HTTPS или SSH для нужного аккаунта):

```bash
git remote add origin https://github.com/<NEW_ACCOUNT>/<NEW_REPO>.git
git push -u origin main
```

Если на компьютере настроен SSH-ключ под другой GitHub-аккаунт (или используется отдельный SSH-алиас из `~/.ssh/config`):

```bash
git remote add origin git@github.com:<NEW_ACCOUNT>/<NEW_REPO>.git
git push -u origin main
```

После `git push -u origin main` убедитесь, что `git status` показывает `nothing to commit, working tree clean`.
