Цель: привести проект к предсказуемой архитектуре состояния и данных, разбить переросшие файлы, убрать prop drilling, заменить самодельные решения на стандартные инструменты.

Стек-решение (обосновать в начале ответа, 5–10 строк):
- Zustand — клиентское UI/локальное состояние (вместо текущего Redux events-стора).
- Zod — схемы/валидация на границах (API-ответы, формы, URL, storage).
- TanStack Query — серверное состояние: запросы, кэш, инвалидация, optimistic updates, retry. Никаких ручных useEffect+useState для fetch.
- Next.js Server Actions ("use server") — мутации и чтение серверных данных там, где это уместно; API routes оставить только для внешних потребителей/webhooks/долгих задач.
- nuqs (или аналог) — состояние фильтров/табов/страниц в URL.
- tRPC — опционально, если нужен typesafe-слой; если нет — типизированные server actions + Zod.
- react-hook-form + Zod — формы.
- XState — только если есть сложные конечные автоматы (генерация, голосовой ввод, пайплайн); иначе не тащить.

Задачи:

A. Аудит «тяжёлых» файлов (>500 строк)
- Найди все файлы проекта длиннее 500 строк.
- Выведи таблицу: путь, строк, что внутри (компоненты/хуки/типы/константы/сайд-эффекты), план разбиения.
- Разбей по правилам: один компонент — один файл; хуки — в hooks/; типы — в types/; схемы Zod — в schemas/; константы — в constants/; утилиты — в utils/; server-логика — в server/ или actions/.
- Сохраняй публичные экспорты/пути, если на них есть ссылки, через re-export barrel-файлы. Не ломай импорты без необходимости.
- После разбиения прогони typecheck/lint, убедись, что нет циклических импортов.

B. Prop drilling
- Найди места, где пропсы пробрасываются через 3+ уровня (или через «прокси»-компоненты, которым эти пропсы не нужны).
- Исправь: поднять состояние в Zustand-стор по домену (canvases, assets, studio, ui, generation) или композиция через children/render-props/контекст только там, где это действительно локальный контекст (например, CanvasContext).
- Не превращать всё в глобальный стор: правило — server state в TanStack Query, UI-состояние в Zustand, локальный контекст в React Context.
- Покажи до/после на 2–3 примерах.

C. Redux events-стор (переписать)
- Текущий файл: eventsSlice счётчики publicFeed/replacePhoto/canvasesChanged + ручной singleton getAppStore + emit*-функции.
- Заменить на Zustand:
  - store/events.ts: create<EventsState>()((set) => ({ publicFeed: 0, replacePhoto: 0, canvasesChanged: 0, emitPublicFeed: () => set(s => ({ publicFeed: s.publicFeed + 1 })), ... }))
  - Для SSR/Next.js: использовать паттерн с per-request store (createStore + StoreProvider) или zustand/context, чтобы не шарить состояние между запросами.
  - emit*-функции оставить как тонкие обёртки над store.getState().emit...() или заменить на хуки/селекторы.
  - Селекторы + shallow для подписки только на нужный счётчик.
- Если Redux используется где-то ещё — не удалять пакет, а изолировать: описать, что осталось и почему.
- Проверить, что события не вызывают лишних ререндеров: подписка через useStore(selector).

D. Состояние и схемы: Zustand + Zod
- Ввести доменные сторы (примерная структура):
  - store/ui.ts (sidebar, модалки, тосты)
  - store/studio.ts (активный канвас, выделение, зум, режим редактирования)
  - store/generation.ts (статус генерации, очередь, skeleton-фреймы)
  - store/assets.ts (локальные ассеты, pending ids)
  - store/events.ts (см. пункт C)
- Все persisted-данные (localStorage/sessionStorage/cookies) — через Zod-схемы + безопасный parse с fallback; ключи брать из keys.ts, не хардкодить строки.
- Zod-схемы: domain-модели (Canvas, Frame, Asset, ChatMessage, PublicWork, Connector, BrandKit, Skill, StyleChip, Theme), API-ответы, URL-параметры, формы.
- Вывод типов из Zod (z.infer), не дублировать типы руками.
- Валидация на границах: server actions, route handlers, парсинг storage/URL.

E. TanStack Query вместо useEffect+fetch
- Найди все useEffect, где есть fetch/axios/вызовы API, и все функции-загрузчики.
- Заменить на useQuery/useMutation:
  - queryKey — из keys.ts (уже есть QueryKeyRoot/studioCanvasesQueryKey/canvasPreviewQueryKey — расширить).
  - staleTime/gcTime/refetchOnWindowFocus — осознанно, по домену.
  - Инвалидация после мутаций (invalidateQueries по префиксу).
  - Optimistic updates для избранного, переименований, лайков.
  - Suspense-режим и error boundaries — где уместно.
- QueryClient — в провайдере; для Next.js App Router учесть серверный префетч (HydrationBoundary) там, где нужно.
- Не оставлять «ручные» кэши в Zustand для серверных данных.

F. API routes → Server Actions
- Проведи инвентаризацию: список всех route handlers и что они делают (read/write, кто вызывает: только наш UI или внешние клиенты/webhooks).
- Всё, что вызывается только из нашего UI и является мутацией/чтением пользовательских данных — перенести в Server Actions ("use server"):
  - actions/canvases.ts, actions/assets.ts, actions/public.ts, actions/connectors.ts, actions/brandKit.ts, actions/chats.ts и т.д.
  - В каждом action: Zod-валидация входа, проверка сессии/прав, вызов доменного сервиса, возврат типизированного результата (Result<T, E> или { ok, data, error }).
  - Ревалидация: revalidatePath/revalidateTag + инвалидация TanStack Query на клиенте.
- API routes оставить только для: внешних интеграций, webhooks, OAuth callback, долгих/стриминговых задач, публичных API. Явно перечисли, что осталось и почему.
- Не смешивать серверные секреты и клиентский код; не импортировать server-only модули в клиентские компоненты.

G. keys.ts — предложить вариант
- Расширить и упорядочить:
  - LocalStorageKey/SessionStorageKey/CookieName/HeaderName/UrlParam — оставить, добавить недостающие (например, theme, onboarding, sidebar, filters).
  - QueryKey: сделать фабрику ключей (queryKeys.canvases.list(), queryKeys.canvases.detail(id), queryKeys.assets.list(filters)) с иерархией для точечной инвалидации.
  - Zustand persist keys — через префикс + версию схемы (v1/v2) для миграций.
  - Server Action / route теги: revalidateTag-константы.
  - AppEventName: либо оставить для совместимости, либо заменить на типизированные события Zustand-стора; если оставляем — пометить как deprecated с планом удаления.
  - Схемы Zod для URL-параметров и storage — рядом или в schemas/keys.ts.
  - Показать полный обновлённый файл keys.ts (или его diff) + пример использования в queryKeys и persist.

H. Фреймворки/библиотеки — краткий обзор выбора
- State: Zustand (выбор), Jotai, Valtio, Redux Toolkit, XState.
- Server state: TanStack Query (выбор), SWR, RTK Query, Apollo (если GraphQL).
- Схемы/валидация: Zod (выбор), Valibot, Yup, ArkType.
- Формы: react-hook-form + Zod, Conform, TanStack Form.
- URL state: nuqs, use-query-params.
- RPC/контракты: tRPC, OpenAPI + codegen, Server Actions + Zod.
- Для каждого — 1 строка: когда выбирать и почему не выбрали.

Правила реализации:
- Не ломать существующие сценарии и маршруты.
- Не тащить новую библиотеку без обоснования; если можно решить текущим стеком — решай.
- Все новые модули — с типами, Zod-валидацией на границах, обработкой ошибок.
- Сохранять читаемость: маленькие файлы, явные экспорты, без «магических» строк.
- Миграция поэтапная: сначала инфраструктура (Zustand, Zod, TanStack Query, QueryClientProvider, StoreProvider), потом домены, потом удаление старого.
- Для каждого этапа — чек-лист проверки (typecheck, lint, ручные сценарии: открыть канвас, сгенерировать, опубликовать, коннектор, assets, папки).

Формат ответа:
1) Краткое решение по стеку и почему.
2) Таблица файлов >500 строк + план разбиения.
3) Найденный prop drilling: примеры до/после.
4) Новый events-стор на Zustand (код) + как заменить emit*-вызовы.
5) Структура store/ + schemas/ + примеры Zod-схем и persist.
6) План перевода useEffect+fetch на TanStack Query (пример до/после, ключи).
7) Инвентаризация API routes → Server Actions (таблица: route, кто вызывает, куда переносим, что остаётся).
8) Обновлённый keys.ts (полный код или diff) + примеры queryKeys/persist.
9) Обзор фреймворков (таблица).
10) Пошаговый план миграции и чек-лист проверки.