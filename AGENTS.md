# БАЗА ЗНАНИЙ ПРОЕКТА

**Сгенерировано:** 2026-05-31
**Проект:** shiba-map
**Тип:** Монорепозиторий (frontend + backend)

## ОБЗОР

Социальная карта для владельцев сиба-ину. Монорепо с фронтендом на React/Vite и бэкендом на NestJS/Prisma. Ориентирован на мобильные устройства (включая Telegram WebApp) и десктоп.

## СТРУКТУРА

```
.
├── frontend/          # React 19 + Vite + MUI + Яндекс Карты
│   ├── src/feature/   # Фичи (auth, map, siba, tour)
│   ├── src/pages/     # Страницы роутов
│   ├── src/routes/    # HashRouter + защита роутов
│   ├── src/shared/    # API, UI-kit, хуки, контекст, иконки
│   └── src/styles/    # Глобальные SASS
├── backend/           # NestJS + Prisma + Postgres
│   ├── src/modules/   # Доменные модули (auth, places, users и др.)
│   ├── src/common/    # Общие утилиты / фильтры
│   ├── src/config/    # ConfigModule
│   └── prisma/        # Схема + миграции
├── docs/              # Документация
└── .omo/              # Планы и заметки
```

## ГДЕ ИСКАТЬ

| Задача | Расположение | Примечания |
|--------|--------------|------------|
| Логика авторизации | `frontend/src/feature/auth/` / `backend/src/modules/auth/` | JWT + Telegram WebApp initData |
| Карта / POI | `frontend/src/feature/map/` / `backend/src/modules/places/` | Яндекс Карты v3, кластеры, drawers |
| API-клиент | `frontend/src/shared/api/` | Хуки react-query |
| UI-компоненты | `frontend/src/shared/ui/` | На базе MUI |
| Схема БД | `backend/prisma/schema.prisma` | Единый источник истины |
| Точка входа бэка | `backend/src/main.ts` | NestFactory, глобальный префикс `/api` |
| Точка входа фронта | `frontend/src/app.tsx` | Только компонент Routes |

## КОНВЕНЦИИ

**Фронтенд (строгие):**
- `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`
- `verbatimModuleSyntax: true` — для типов используй `import type`
- `erasableSyntaxOnly: true` — без `enum`, `namespace`, синтаксиса типов во время выполнения
- `noUncheckedSideEffectImports: true`
- ESLint: js.recommended + tseslint.recommended + react-hooks + react-refresh

**Бэкенд (строгий, но мягче):**
- `strict: true`, но `noUnusedLocals: false`, `noUnusedParameters: false`
- CommonJS, декораторы включены
- `ignoreDeprecations: "6.0"` в tsconfig

**CSS:**
- SASS-модули (`.module.sass`) для scoped-стилей
- Минимальные глобальные стили в `styles/base.sass`

## АНТИПАТТЕРНЫ (В ЭТОМ ПРОЕКТЕ)

1. **Только одно подавление `any`:** `frontend/src/feature/map/general-map.utils.ts:354` (`// eslint-disable-next-line @typescript-eslint/no-explicit-any`). Типы Яндекс Карт вынуждают.
2. **12 `!important` в SASS** в 3 файлах (profile, people-list-overlay, health-pass). Признак битвы специфичности с MUI — не добавлять новые.
3. **Нет ограничения `console.*`** в ESLint. Сейчас используется для warnings/errors; не размножать.
4. **Нет `@ts-ignore` / `@ts-expect-error`** в кодовой базе. Не вводить.

## УНИКАЛЬНЫЕ РЕШЕНИЯ

- **HashRouter** вместо BrowserRouter (совместимость с Telegram WebApp / статическим хостингом).
- **Авторизация через Telegram WebApp** через `initData` + fallback на deep link.
- **Ручное разбиение чанков** в Vite: vendor, mui, maps, query, forms.
- **Глобальный префикс `/api`** на бэкенде; CORS-ориджин управляется через env `CORS_ORIGIN`.
- **Сгенерированные Prisma-модели** живут в `backend/src/generated/prisma`.

## КОМАНДЫ

```bash
# Dev (frontend + backend одновременно)
npm run dev

# Сборка
npm run build

# Линт
npm run lint

# Превью / деплой только фронтенда
npm run preview
npm run deploy
```

## ПРИМЕЧАНИЯ

- `.env` и `.env.*` в gitignore (разрешён только `.env.example`).
- Деплой на `gh-pages` из `frontend/build`.
- Загрузки файлов на бэкенде раздаются статически через `@nestjs/serve-static`.
- До этого файла не существовало `AGENTS.md` / `CLAUDE.md` / `GEMINI.md`.
- **README устарел**: утверждает React 18 и Supabase, а на деле стек — React 19 и самописный NestJS/Passport.
- **Безопасность**: `backend/.env` содержит захардкоженные `JWT_SECRET` и `DB_PASSWORD`. Убедись, что файл не попал в git (в `.gitignore` есть `.env`, но проверь `git status`).
