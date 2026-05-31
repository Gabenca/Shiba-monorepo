# БАЗА ЗНАНИЙ БЭКЕНДА

**Сгенерировано:** 2026-05-31

## ОБЗОР

Бэкенд на NestJS + Prisma + Postgres. Модульная архитектура, авторизация Passport/JWT, загрузка файлов через serve-static.

## СТРУКТУРА

```
backend/src/
├── common/     # Guards, interceptors, pipes, filters
├── config/     # ConfigModule + валидация env
├── generated/  # Сгенерированный Prisma-клиент / модели
└── modules/    # Доменные модули (19 модулей)
```

## ГДЕ ИСКАТЬ

| Задача | Расположение | Примечания |
|--------|--------------|------------|
| Авторизация | `modules/auth/` | Passport JWT + Telegram initData |
| Места / POI | `modules/places/` | CRUD + геолокация |
| Пользователи | `modules/users/` | Профили, подписки |
| Здоровье | `modules/health/` | Вакцинация, трекинг паразитов |
| Загрузки | `modules/upload/` | Multer + serve-static |
| Схема БД | `prisma/schema.prisma` | Единый источник истины |
| Точка входа | `main.ts` | NestFactory, префикс `/api`, CORS |

## КОНВЕНЦИИ

- `strict: true`, но `noUnusedLocals: false`, `noUnusedParameters: false`
- CommonJS, декораторы включены
- `ignoreDeprecations: "6.0"` в tsconfig
- ValidationPipe с `whitelist: true`, `forbidNonWhitelisted: true`

## ПРИМЕЧАНИЯ

- Глобальный префикс `/api` задан в `main.ts`.
- CORS-ориджин управляется через env `CORS_ORIGIN` (по умолчанию `http://localhost:5173`).
- Загрузки раздаются статически через `@nestjs/serve-static`.
- `.env` и `.env.*` в gitignore.
