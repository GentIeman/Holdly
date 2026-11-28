# AGENTS.md

## Обзор проекта

Holdly — приложение для закладок: авторизация/регистрация, список закладок и предпросмотр ссылок.

Архитектура (pnpm-workspace, `packages/*`):

- корень — Vue 3 SPA на Vite (`@holdly/app`, порт 3000, hot reload);
- `packages/api` — Hono BFF (`@holdly/api`, порт 3001), проксирует запросы к внешнему Strapi;
- данные живут в CMS Strapi.

Стек: Vue 3 (`<script setup>`, Composition API), Pinia, vue-router, TypeScript strict, Zod, ofetch, Hono 4, Vite 8; качество кода — oxlint, oxfmt, stylelint, husky + lint-staged.

## Правила — соблюдать всегда

- Фронтенд ходит только в BFF через `@/utils/api` (`credentials: "include"`). Не отправляйте JWT Strapi на клиент.
- Токены живут в httpOnly-куках BFF (`secure` в проде, `sameSite: Lax`); клиенту отдаются только данные пользователя. Не читайте и не пишите токены во фронтенде.
- Доменный код — в `src/features/<feature>/{components,composables,stores}`; общие UI-компоненты — в `src/components/ui/` с префиксом `H`, не наоборот.
- `@` = `src/` (одинаково в `tsconfig.json` и `vite.config.ts`). Импорт через `@/...`.
- В API: вход — Zod-схема + `validate(...)`, ошибки — только `httpError(ctx, status, code, message)` с кодом из `utils/errors.ts` и форматом `{ error: { code, message } }`.
- В API: для HTTP-запросов используйте `ofetch` (нативный `fetch` не нужен); пользовательские URL не запрашивайте напрямую.
- Не добавляйте `any`, `!` (non-null assertion) и `console` без причины.

## Структура проекта

```text
.
├── package.json, pnpm-workspace.yaml, vite.config.ts, tsconfig.json
├── oxlint / oxfmt / stylelint / lint-staged.config.ts, .husky/
├── src/                          # Vue SPA (:3000)
│   ├── main.ts, App.vue, env.d.ts
│   ├── pages/                    # bookmarks.vue, sign.vue
│   ├── layouts/                  # default.vue, sign.vue
│   ├── router/index.ts           # роуты, мета layout/requiresAuth, guard
│   ├── components/
│   │   ├── ui/                   # общие H* компоненты; form/, skeleton/, toast/
│   │   └── layout/               # HHeader.vue
│   ├── features/
│   │   ├── bookmark/             # components/, composables/, stores/
│   │   └── user/                 # components/, stores/
│   ├── composables/              # общие композаблы (useFormSchema.ts)
│   ├── utils/                    # api.ts, errorMessages.ts, getDomain.ts, ...
│   └── assets/css/               # main.css → base.css, semantic.css → primitives.css
└── packages/api/                 # Hono BFF (:3001)
    ├── package.json, vite.config.ts, tsconfig.json
    └── src/
        ├── index.ts              # app.route("/api", ...), CORS, notFound, onError
        ├── routes/               # auth.ts, bookmarks.ts
        ├── schemas/              # auth.ts, bookmarks.ts, externalUrl.ts
        └── utils/                # config.ts, cookies.ts, errors.ts, safeFetch.ts, ...
```

## Разработка

```bash
pnpm dev:all                        # фронт + API одновременно
pnpm dev                            # только фронт (:3000)
pnpm dev:api                        # только API (:3001)
pnpm preview                        # просмотр собранного фронта (:3000)
pnpm build                          # сборка фронта → dist/
pnpm --filter @holdly/api build     # сборка API → packages/api/dist/
pnpm --filter @holdly/api start     # запуск собранного API (node dist/index.js)
pnpm typecheck:all                  # typecheck фронта (vue-tsc) и API (tsc)
pnpm lint:oxlint                    # oxlint .
pnpm format:fix                     # oxfmt . (весь репозиторий)
pnpm lint:style:fix                 # stylelint --fix для src/**/*.{vue,css}
```

Оба dev-сервера используют `strictPort`: если порт 3000/3001 занят сообщите об этом.

Хуки: `pre-commit` → `lint-staged` (`*.ts`: oxfmt + oxlint; `*.vue`: oxfmt + oxlint + stylelint; `*.css`: oxfmt + stylelint; `*.{json,html}`: oxfmt — только изменённые файлы), `pre-push` → `pnpm lint:oxlint && pnpm typecheck:all` (lint проверяет весь проект).

## Стиль кода

- TypeScript: конфиги `tsconfig.json` в корне и `packages/api/tsconfig.json`.
- Форматирование: запускайте `pnpm exec oxfmt <файлы>`; настройки в `oxfmt.config.ts`.
- Линтер: запускайте `pnpm exec oxlint <файлы>`; настройки в `oxlint.config.ts`.
- Стили в Vue/CSS: запускайте `pnpm exec stylelint <файлы> --fix`; настройки в `stylelint.config.ts`.
- Vue: `<script setup lang="ts">`, Composition API, Pinia setup-stores (`useXStore`), имена общих UI-компонентов с префиксом `H`.
- Импорты/экспорты: алиас `@/...` для фронтенда; сторы и утилиты — именованные экспорты; роутер и Hono-приложение/роуты — `export default`.

## Skills

- `honojs` — локальный гайд `.opencode/skills/honojs/SKILL.md`; используйте при работе с API на Hono.

## Типовые задачи

- **Новый эндпоинт:** схема в `packages/api/src/schemas` → `validate(...)` в роуте → регистрация в `packages/api/src/index.ts`; вызов во фронте — через `api` из `@/utils/api`.
- **Ошибка во фронте:** сообщения в `src/utils/errorMessages.ts`; `getErrorCode(error)` и `getErrorMessage(error, messages)` из `src/utils/api.ts`.

## Безопасность

- CORS разрешает только доверенный origin фронтенда с `credentials: true`; не ослабляйте настройки CORS без задачи.
- Внешние URL для `link-metadata`: `assertSafeExternalHttpUrl` и `readHtml` из `utils/safeFetch.ts` (SSRF, лимиты размера и времени).

## Проверки перед коммитом

- Коммиты и PR создаёт автор вручную; агент не выполняет `git commit`, `git push` и не открывает PR без явной просьбы.
- Перед завершением задачи запустите проверки из раздела «Разработка» (`lint:oxlint` и `typecheck:all`); при изменении Vue/CSS — stylelint из раздела «Стиль кода».
- Хуки сработают при коммите автора; обходить хуки нельзя.
