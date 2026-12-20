# Съёмка лендинга

`/capture` — локальная сцена для съёмки, а не способ авторизации.
Только `next dev` с `DECKVA_CAPTURE=1`, адрес `127.0.0.1` или `localhost`,
чистый профиль без сессии. В остальных случаях маршрут отдаёт 404.
`ADMIN` существует только в React-контексте сцены. Сессия NextAuth не создаётся,
доступа к `/admin`, чужим холстам и серверным действиям этот профиль не даёт.

Кадры Community и примеров лежат в `public/landing/carousels`. При замене
оригиналов выполните `node --import tsx scripts/landing-carousels.mts ../motion`.
Папки перечислены в `lib/landing-carousels.ts`, в каждой `01.jpg` — обложка,
`02.jpg`–`04.jpg` — продолжение. Для обычной съёмки оригиналы не нужны.

Подготовка на Windows с установленным Edge (PowerShell из корня проекта):

```powershell
npm install --prefix .next/landing-kit --no-save --no-audit --no-fund playwright-core @ffmpeg-installer/win32-x64
node --import tsx scripts/landing-photos.mts
$env:DECKVA_CAPTURE='1'
npm run dev -- --hostname 127.0.0.1 --port 4176
```

Второй шаг отправляет только `public/blog/pear-study.webp` и `blue-muse.webp`
в настроенный `DECKVA_TOOLS_URL`. Для повторного дубля можно использовать
уже обработанные фото в `.next/landing-kit/photos`. Во время съёмки панель
применяет сохранённые результаты с сокращённой паузой. Фильтр работает на холсте.

Во втором терминале:

```powershell
node scripts/capture-landing.mjs
```

Скрипт перезаписывает WebP и MP4 в `public/landing/studio`. Можно выбрать
этапы аргументами: `home`, `gallery`, `editor`, `photos`, `effects`, `publish`.
`publish` только монтирует локальные файлы из `.next/landing-kit`, без деплоя.
Для ручного кадра откройте `http://127.0.0.1:4176/capture?scene=editor`
в приватном окне. Другие сцены: `home`, `mobile`, `remove-bg`, `upscale`, `effects`.
После съёмки остановите сервер и удалите флаг (`Remove-Item Env:DECKVA_CAPTURE`).
