# БАЗА ЗНАНИЙ ФРОНТЕНДА

**Сгенерировано:** 2026-05-31

## ОБЗОР

Фронтенд на React 19 + Vite. Стили — MUI + SASS, карта — Яндекс Карты, серверное состояние — react-query.

## СТРУКТУРА

```
frontend/src/
├── feature/   # Доменные модули (auth, map, siba, tour)
├── pages/     # Страницы уровня роута
├── routes/    # HashRouter + защита ProtectedRoute
├── shared/    # API, UI-kit, контекст, хуки, иконки, утилиты
└── styles/    # Глобальные SASS (base.sass)
```

## ГДЕ ИСКАТЬ

| Задача | Расположение | Примечания |
|--------|--------------|------------|
| Флоу авторизации | `feature/auth/` | Telegram WebApp + email-формы |
| Логика карты | `feature/map/` | Яндекс Карты, кластеры, drawers |
| API-хуки | `shared/api/` | react-query-хуки по доменам |
| UI-kit | `shared/ui/` | Обертки на MUI и кастомные компоненты |
| Иконки | `shared/icons/` | Кастомные SVG-иконки |
| Роуты | `routes/` | HashRouter; константы PATH в `shared/constants/path` |

## КОНВЕНЦИИ

- `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`
- `verbatimModuleSyntax: true` — для типов используй `import type`
- `erasableSyntaxOnly: true` — без `enum`, `namespace`, синтаксиса типов во время выполнения
- `noUncheckedSideEffectImports: true`
- ESLint: js.recommended + tseslint.recommended + react-hooks + react-refresh

## АНТИПАТТЕРНЫ (В ЭТОМ ПРОЕКТЕ)

1. **Только одно подавление `any`:** `feature/map/general-map.utils.ts:354` — вынуждено типами Яндекс Карт.
2. **12 `!important` в SASS** в 3 файлах — битва специфичности с MUI.
3. **Нет `@ts-ignore` / `@ts-expect-error`** в кодовой базе. Не вводить.

## ПРИМЕЧАНИЯ

- HashRouter (не BrowserRouter) для совместимости с Telegram WebApp / статическим хостингом.
- Ручное разбиение чанков в Vite: vendor, mui, maps, query, forms.
- `console.*` не ограничен в ESLint — использовать умеренно.
