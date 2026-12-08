---
name: brand-view
description: >-
  Build Deckva social posters and motion clips in brand/view from landing
  examples. Use when the user asks for brand/view, постеры, карточки для
  постов, кольцо карточек, карусель, prompt-анимацию, or social stills and
  video from public/landing/examples.
---

# Brand view

Постеры живут в `brand/view/*.html`. Кадр и ролик снимаются с этих страниц (16:9, кроме `social.html` 2:1). Примеры слайдов: `public/landing/examples/*.webp`.

## Правила

- используй стиль моего проекта — без borders, shadows
- лого без подписи deckva. На кадре логотипа может не быть.
- используй только Manrope шрифт в стиле Bold / Regular / UltraBold
- не используй курсив, и всякие черты
- используй где нужно Fade Effects / Blur
- минимализм в стиле Miro

## Как это применять

- Фон может быть светлым (`#fff` / `#f6f6f6`), как студия. Карточки и поле промпта отделяются заливкой, не обводкой и не тенью. Края кадра гаснут в цвет фона.
- Логотип не обязателен. Если он есть — только знак из `components/logo/logo-paths.ts`, без слова Deckva.
- Google Fonts: `Manrope` только `wght@400;700;800`. Regular — текст и подписи контролов, Bold — акценты, UltraBold — редкий крупный заголовок. Других гарнитур и начертаний нет.
- Без курсива, подчёркивания, разделителей, линеек и декоративных штрихов.
- Края кадра и дальние карточки гасятся градиентом. Появление меню, смена модели и states кнопки Send идут через opacity + `blur`, как в prompt composer.
- Контролы как в студии: мягкий прямоугольник (`rounded-md` у кнопок, `rounded-2xl` у поля и меню), высота в духе `h-9`, иконки stroke 1.5. Один объект на кадр, много воздуха.
- Слайды только из `public/landing/examples`. Не рисовать чужие макеты и не подписывать карточки.

## Сцены

- `ring.html` — вертикальные карточки по кольцу, оборот 8 с (45°/с), кадр `ring.jpg`, ролик `ring.mp4`.
- `prompt.html` — поле студии один в один: «О чём будет карусель?», плюс, модель, история, круглая отправка (`#2f5bff`, когда есть текст). Знаки моделей те же, что в `BrandIcon`: Claude `#D97757`, OpenAI `#10A37F`, Gemini `#8E75B2`, DeepSeek `#4D6BFE`, Qwen `#615CED`. Под полем — недавние темы и ряд «Или возьмите готовую тему» из `lib/studio/starter-topics.ts`. Ролик `prompt.mp4`, кадр `prompt.jpg`.
- Кольцо стоит в оптическом центре кадра.
- Уже есть `cards.html`, `reel.html`, `social.html`. Новые сцены не возвращают тени и wordmark.

`?render` замирает сцену. `window.__deckvaSeek(seconds)` ставит время. Снять кадры и собрать mp4 через Chrome headless + ffmpeg, 1920×1080, 30 fps.
