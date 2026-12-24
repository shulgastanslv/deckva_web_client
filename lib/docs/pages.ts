import type { AppLocale } from "@/lib/i18n/config";

import {
  DOC_SLUGS,
  type DocBlock,
  type DocLocaleCopy,
  type DocPage,
  type DocSlug,
} from "@/lib/docs/types";

type L = Record<AppLocale, string>;

function t(ru: string, en: string, be: string): L {
  return { ru, en, be };
}

function page(
  slug: DocSlug,
  group: DocPage["group"],
  title: L,
  description: L,
  blocks: Record<AppLocale, DocBlock[]>,
): DocPage {
  const copy = {} as Record<AppLocale, DocLocaleCopy>;
  for (const locale of ["ru", "en", "be"] as const) {
    copy[locale] = {
      title: title[locale],
      description: description[locale],
      blocks: blocks[locale],
    };
  }
  return { slug, group, copy };
}

function p(text: string): DocBlock {
  return { type: "p", text };
}
function h2(id: string, text: string): DocBlock {
  return { type: "h2", id, text };
}
function ul(items: string[]): DocBlock {
  return { type: "ul", items };
}
function note(text: string): DocBlock {
  return { type: "note", text };
}
function table(
  headers: [string, string],
  rows: [string, string][],
): DocBlock {
  return { type: "table", headers, rows };
}
function pre(text: string): DocBlock {
  return { type: "pre", text };
}

export const DOC_PAGES: DocPage[] = [
  page(
    "overview",
    "start",
    t("Введение", "Introduction", "Уводзіны"),
    t(
      "Как устроен бесконечный холст Deckva и с чего начать.",
      "How the Deckva infinite canvas works, and where to start.",
      "Як уладкаваны бясконцы холст Deckva і з чаго пачаць.",
    ),
    {
      ru: [
        h2("what", "Что вы собираете"),
        p(
          "Deckva — студия социальных каруселей. Работа живёт на бесконечном холсте: каждый слайд — это фрейм 1080×1350. Внутри фрейма лежат текст, фото, фигуры и медиа. Снаружи можно держать референсы, черновики и отдельные картинки.",
        ),
        p(
          "Генерация собирает набор фреймов по теме. Дальше вы правите композицию руками: двигаете объекты, меняете шрифт, кроете фото, выравниваете слайды и экспортируете готовые кадры.",
        ),
        note(
          "Справка описывает холст студии. Если вы открыли чужую публичную работу, оригинал не меняется — можно сделать свою копию и продолжить на ней.",
        ),
        h2("flow", "Обычный ход работы"),
        ul([
          "На главной студии опишите тему или откройте пустой канвас.",
          "Дождитесь генерации: слайды появятся фреймами на холсте.",
          "Выберите фрейм и правьте объекты внутри него.",
          "Проверьте порядок слайдов, превью карусели и телефон.",
          "Сохраните проект, скачайте PNG/ZIP или опубликуйте работу.",
        ]),
        h2("map", "Карта справки"),
        ul([
          "Студия — вход, проекты, шаблоны и чат.",
          "Холст и фреймы — устройство бесконечной доски и слайдов.",
          "Инструменты, выделение, текст, медиа и слои — ежедневная правка.",
          "Навигация, экспорт и горячие клавиши — скорость и выдача файла.",
          "MCP — как подключить Deckva к Cursor, Claude, Codex и другим клиентам.",
        ]),
      ],
      en: [
        h2("what", "What you build"),
        p(
          "Deckva is a studio for social carousels. A project lives on an infinite canvas: each slide is a 1080×1350 frame. Text, photos, shapes, and media sit inside the frame. References, drafts, and loose images can live outside it.",
        ),
        p(
          "Generation places a set of frames for a topic. After that you edit by hand: move objects, change type, crop photos, line slides up, and export the finished frames.",
        ),
        note(
          "This reference covers the studio canvas. Opening someone else’s public work does not change the original — make your own copy and continue there.",
        ),
        h2("flow", "A normal session"),
        ul([
          "On the studio home, describe a topic or open an empty canvas.",
          "Wait for generation: slides appear as frames on the canvas.",
          "Select a frame and edit the objects inside it.",
          "Check slide order, the carousel preview, and the phone preview.",
          "Save the project, download PNG/ZIP, or publish the work.",
        ]),
        h2("map", "How this reference is organized"),
        ul([
          "Studio — home, projects, templates, and chat.",
          "Canvas and frames — the infinite board and the slides.",
          "Tools, selection, type, media, and layers — everyday editing.",
          "Navigation, export, and shortcuts — speed and file output.",
          "MCP — how to connect Deckva to Cursor, Claude, Codex, and other clients.",
        ]),
      ],
      be: [
        h2("what", "Што вы збіраеце"),
        p(
          "Deckva — студыя сацыяльных каруселяў. Праца жыве на бясконцым холсце: кожны слайд — фрэйм 1080×1350. Унутры фрэйма ляжаць тэкст, фота, фігуры і медыя. Звонку можна трымаць рэферэнсы і асобныя выявы.",
        ),
        p(
          "Генерацыя збірае набор фрэймаў па тэме. Далей вы правіце кампазіцыю рукамі: рухаеце аб’екты, мяняеце шрыфт, кадравуеце фота і экспартуеце гатовыя кадры.",
        ),
        note(
          "Даведка апісвае холст студыі. Калі вы адкрылі чужую публічную працу, арыгінал не мяняецца — можна зрабіць сваю копію.",
        ),
        h2("flow", "Звычайны ход працы"),
        ul([
          "На галоўнай студыі апішыце тэму або адкрыйце пусты канвас.",
          "Дачакайцеся генерацыі: слайды з’явяцца фрэймамі на холсце.",
          "Выберыце фрэйм і праўце аб’екты ўнутры яго.",
          "Праверце парадак слайдаў і прэв’ю.",
          "Захавайце праект, спампуйце PNG/ZIP або апублікуйце працу.",
        ]),
        h2("map", "Карта даведкі"),
        ul([
          "Студыя — уваход, праекты, шаблоны і чат.",
          "Холст і фрэймы — бясконцая дошка і слайды.",
          "Інструменты, вылучэнне, тэкст, медыя і слаі — штодзённая праўка.",
          "Навігацыя, экспарт і гарачыя клавішы — хуткасць і выдача файла.",
          "MCP — як падключыць Deckva да Cursor, Claude, Codex і іншых кліентаў.",
        ]),
      ],
    },
  ),
  page(
    "studio",
    "start",
    t("Студия", "Studio", "Студыя"),
    t(
      "Главная, проекты, шаблоны и вход в холст.",
      "Home, projects, templates, and entering the canvas.",
      "Галоўная, праекты, шаблоны і ўваход на холст.",
    ),
    {
      ru: [
        h2("home", "Главная студии"),
        p(
          "После входа откройте /studio. Здесь можно создать новую работу, продолжить недавний проект или найти пример в публичной ленте. Чтобы начать с нуля, откройте пустой холст.",
        ),
        ul([
          "Выберите формат: карусель, презентация, рилс, реклама, пост, изображение или видео.",
          "Опишите тему, аудиторию и тон. Для карусели или презентации можно указать число слайдов.",
          "Шаблон из ленты открывает копию в вашем редакторе.",
        ]),
        h2("projects", "Проекты"),
        p(
          "Сохранённые канвасы лежат в списке проектов. Откройте карточку, чтобы продолжить. Автосохранение пишет проект в аккаунт во время работы. Переименуйте холст в шапке редактора.",
        ),
        h2("brand", "Бренд-кит"),
        p(
          "В студии можно сохранить палитру, шрифты и логотипы. Кит подставляется в генерацию и помогает держать слайды в одном визуальном ключе.",
        ),
        h2("enter", "Вход на холст"),
        p(
          "Редактор открывает бесконечный холст, левую панель инструментов, правый чат и шапку с сохранением, превью и экспортом. Чат можно свернуть, холст — развернуть на всю ширину.",
        ),
      ],
      en: [
        h2("home", "Studio home"),
        p(
          "After signing in, open /studio to create something new, resume a recent project, or browse the public feed for ideas. To start from scratch, open a blank canvas.",
        ),
        ul([
          "Choose a format: carousel, presentation, reel, ad, post, image, or video.",
          "Describe the topic, audience, and tone. For a carousel or presentation, you can specify the slide count.",
          "A feed template opens a copy in your editor.",
        ]),
        h2("projects", "Projects"),
        p(
          "Saved canvases live in the project list. Open a card to continue. Autosave writes the project to your account while you work. Rename the canvas in the editor header.",
        ),
        h2("brand", "Brand kit"),
        p(
          "The studio can store a palette, fonts, and logos. The kit feeds generation and keeps slides in one visual key.",
        ),
        h2("enter", "Entering the canvas"),
        p(
          "The editor opens the infinite canvas, the tool rail, the chat on the right, and a header for save, preview, and export. Chat can collapse; the canvas can expand to full width.",
        ),
      ],
      be: [
        h2("home", "Галоўная студыі"),
        p(
          "Пасля ўваходу адкрыйце /studio. Тут можна стварыць новую працу, працягнуць нядаўні праект або знайсці прыклад у публічнай стужцы. Каб пачаць з нуля, адкрыйце пустое палатно.",
        ),
        ul([
          "Выберыце фармат: карусель, прэзентацыя, рылс, рэклама, пост, выява або відэа.",
          "Апішыце тэму, аўдыторыю і тон. Для каруселі або прэзентацыі можна ўказаць колькасць слайдаў.",
          "Шаблон са стужкі адкрывае копію ў вашым рэдактары.",
        ]),
        h2("projects", "Праекты"),
        p(
          "Захаваныя канвасы ляжаць у спісе праектаў. Аўтазахаванне піша праект у акаўнт падчас працы.",
        ),
        h2("brand", "Брэнд-кіт"),
        p(
          "У студыі можна захаваць палітру, шрыфты і лагатыпы. Кіт падстаўляецца ў генерацыю.",
        ),
        h2("enter", "Уваход на холст"),
        p(
          "Рэдактар адкрывае бясконцы холст, панэль інструментаў, чат і шапку з захаваннем, прэв’ю і экспартам.",
        ),
      ],
    },
  ),
  page(
    "canvas",
    "canvas",
    t("Холст", "Canvas", "Холст"),
    t(
      "Бесконечная доска, координаты и что лежит вне слайда.",
      "The infinite board, coordinates, and what lives outside a slide.",
      "Бясконцая дошка, каардынаты і што ляжыць па-за слайдам.",
    ),
    {
      ru: [
        h2("board", "Бесконечная доска"),
        p(
          "Холст не ограничен краем слайда. Можно уйти в сторону, положить референс рядом с каруселью и вернуться к фреймам. Экспорт и публикация берут фреймы, а не весь бесконечный фон.",
        ),
        h2("objects", "Объекты на холсте"),
        p(
          "На доске живут фреймы, секции, текст, изображения, фигуры, линии, стрелки и штрихи пера. Объект можно двигать, масштабировать, закреплять и скрывать. Объекты внутри фрейма обрезаются его краем при показе слайда.",
        ),
        h2("outside", "Что класть вне фрейма"),
        ul([
          "Референсы и исходные фото, которые ещё не вошли в слайд.",
          "Черновой текст и варианты заголовка.",
          "Отдельные картинки, сгенерированные из чата.",
        ]),
        note(
          "Публичное превью собирает целый фрейм: заливка и содержимое внутри. Объекты за краем слайда в карточку не попадают.",
        ),
        h2("history", "История сессии"),
        p(
          "Локальная история в шапке возвращает более раннее состояние этой вкладки. После закрытия вкладки история сбрасывается. Постоянная копия — сохранённый проект.",
        ),
      ],
      en: [
        h2("board", "Infinite board"),
        p(
          "The canvas is not limited to the slide edge. You can pan aside, park a reference next to the carousel, and return to the frames. Export and publish read the frames, not the whole infinite background.",
        ),
        h2("objects", "Objects on the canvas"),
        p(
          "The board holds frames, sections, text, images, shapes, lines, arrows, and pen strokes. An object can be moved, scaled, pinned, and hidden. Objects inside a frame are clipped to that frame when the slide is shown.",
        ),
        h2("outside", "What to keep outside a frame"),
        ul([
          "References and source photos that are not on a slide yet.",
          "Draft copy and headline variants.",
          "Loose images generated from chat.",
        ]),
        note(
          "A public preview captures the whole frame: fill plus content inside. Objects past the slide edge do not appear on the card.",
        ),
        h2("history", "Session history"),
        p(
          "Local history in the header restores an earlier state of this tab. Closing the tab clears that history. The lasting copy is the saved project.",
        ),
      ],
      be: [
        h2("board", "Бясконцая дошка"),
        p(
          "Холст не абмежаваны краем слайда. Можна адысці ўбок, пакласці рэферэнс побач з каруселлю і вярнуцца да фрэймаў. Экспарт і публікацыя бяруць фрэймы.",
        ),
        h2("objects", "Аб’екты на холсце"),
        p(
          "На дошцы жывуць фрэймы, секцыі, тэкст, выявы, фігуры, лініі, стрэлкі і штрыхі пяра. Аб’екты ўнутры фрэйма абразаюцца яго краем.",
        ),
        h2("outside", "Што класці па-за фрэймам"),
        ul([
          "Рэферэнсы і зыходныя фота.",
          "Чарнавы тэкст.",
          "Асобныя выявы з чата.",
        ]),
        note(
          "Публічнае прэв’ю збірае цэлы фрэйм: заліўку і змест унутры.",
        ),
        h2("history", "Гісторыя сесіі"),
        p(
          "Лакальная гісторыя ў шапцы вяртае ранейшы стан гэтай укладкі. Пастаянная копія — захаваны праект.",
        ),
      ],
    },
  ),
  page(
    "frames",
    "canvas",
    t("Фреймы и слайды", "Frames and slides", "Фрэймы і слайды"),
    t(
      "Слайд как фрейм: размер, фон, порядок и превью.",
      "A slide as a frame: size, fill, order, and preview.",
      "Слайд як фрэйм: памер, фон, парадак і прэв’ю.",
    ),
    {
      ru: [
        h2("size", "Размер слайда"),
        p(
          "Базовый фрейм — 1080×1350, портрет 4:5. Инструмент «Фрейм» рисует новый слайд. Выделенный фрейм можно растянуть за ручки и задать ширину с высотой в панели. Пропорции можно зафиксировать.",
        ),
        h2("fill", "Фон фрейма"),
        p(
          "У фрейма есть заливка и обводка. Фон-картинка ставится внутрь слайда и кроет поле кадра. Убрать фон-картинку можно из той же панели, заливка при этом остаётся.",
        ),
        h2("order", "Порядок карусели"),
        p(
          "Слайды идут в порядке фреймов. Добавьте слайд, дублируйте его, сдвиньте раньше или позже. Превью карусели и телефон показывают ту же последовательность.",
        ),
        ul([
          "Выделите все фреймы сочетанием, если нужно подвинуть всю ленту.",
          "Секция группирует область холста, но слайдом карусели становится фрейм.",
          "Пустой фрейм экспортируется как кадр с его заливкой.",
        ]),
        h2("preview", "Превью"),
        p(
          "Превью карусели листает готовые кадры. Превью на телефоне показывает, как слайд читается в ленте. Перед публикацией проверьте первый слайд: он становится обложкой карточки.",
        ),
      ],
      en: [
        h2("size", "Slide size"),
        p(
          "The base frame is 1080×1350, a 4:5 portrait. The Frame tool draws a new slide. A selected frame can be resized with handles, and width and height can be set in the panel. Aspect ratio can stay locked.",
        ),
        h2("fill", "Frame fill"),
        p(
          "A frame has a fill and a stroke. A background image sits inside the slide and covers the frame. Clearing the background image leaves the fill in place.",
        ),
        h2("order", "Carousel order"),
        p(
          "Slides follow frame order. Add a slide, duplicate it, or move it earlier or later. Carousel preview and phone preview show the same sequence.",
        ),
        ul([
          "Select every frame if you need to move the whole strip.",
          "A section groups a canvas area; the carousel slide is the frame.",
          "An empty frame exports as a plate of its fill.",
        ]),
        h2("preview", "Preview"),
        p(
          "Carousel preview pages through the finished frames. Phone preview shows how a slide reads in a feed. Check the first slide before publishing: it becomes the card cover.",
        ),
      ],
      be: [
        h2("size", "Памер слайда"),
        p(
          "Базавы фрэйм — 1080×1350, партрэт 4:5. Інструмент «Фрэйм» малюе новы слайд. Вылучаны фрэйм можна расцягнуць і задаць шырыню з вышынёй.",
        ),
        h2("fill", "Фон фрэйма"),
        p(
          "У фрэйма ёсць заліўка і абводка. Фон-выява ставіцца ўнутр слайда. Прыбраць фон-выяву можна з той жа панэлі.",
        ),
        h2("order", "Парадак каруселі"),
        p(
          "Слайды ідуць у парадку фрэймаў. Дадайце слайд, дублюйце яго, зрушце раней або пазней.",
        ),
        ul([
          "Вылучыце ўсе фрэймы, калі трэба зрушыць усю стужку.",
          "Секцыя групуе вобласць холста, а слайдам каруселі становіцца фрэйм.",
          "Пусты фрэйм экспартуецца як кадр са сваёй заліўкай.",
        ]),
        h2("preview", "Прэв’ю"),
        p(
          "Прэв’ю каруселі гартае гатовыя кадры. Перад публікацыяй праверце першы слайд: ён становіцца вокладкай карткі.",
        ),
      ],
    },
  ),
  page(
    "tools",
    "canvas",
    t("Инструменты", "Tools", "Інструменты"),
    t(
      "Выбор, рука, фрейм, фигуры, текст и перо.",
      "Select, hand, frame, shapes, text, and pen.",
      "Выбар, рука, фрэйм, фігуры, тэкст і пяро.",
    ),
    {
      ru: [
        h2("rail", "Панель инструментов"),
        p(
          "Нижняя панель переключает режим холста. После рисования фигуры или текста редактор обычно возвращается к выделению, чтобы объект можно было сразу подвинуть.",
        ),
        table(
          ["Инструмент", "Что делает"],
          [
            ["Выбор", "Выделяет, двигает и масштабирует объекты."],
            ["Рука", "Двигает холст. Пробел временно включает панораму."],
            ["Изображение", "Ставит фото с устройства, с холста или из библиотеки."],
            ["Фрейм", "Рисует новый слайд карусели."],
            ["Секция", "Помечает область доски."],
            ["Фигура", "Прямоугольник, эллипс, многоугольник, звезда, линия, стрелка."],
            ["Текст", "Создаёт текстовый блок. Двойной клик открывает правку."],
            ["Перо", "Рисует свободный штрих. Цвет и толщина задаются в панели."],
          ],
        ),
        h2("draw", "Как рисовать"),
        p(
          "Выберите инструмент и протяните по холсту. Линия и стрелка тянутся от точки к точке. Перо пишет, пока зажата кнопка. Esc снимает текущий режим и возвращает выбор.",
        ),
        h2("media-tools", "Инструменты изображения"),
        p(
          "На выделенном фото доступны обрезка, замена, удаление фона, upscale, разделение слоёв и эффекты: блюр, виньетка, яркость, контраст, насыщенность и пресеты цвета.",
        ),
      ],
      en: [
        h2("rail", "Tool rail"),
        p(
          "The bottom bar switches the canvas mode. After you draw a shape or text, the editor usually returns to select so you can move the object at once.",
        ),
        table(
          ["Tool", "What it does"],
          [
            ["Select", "Selects, moves, and scales objects."],
            ["Hand", "Pans the canvas. Space temporarily pans."],
            ["Image", "Places a photo from the device, the canvas, or the library."],
            ["Frame", "Draws a new carousel slide."],
            ["Section", "Marks a board area."],
            ["Shape", "Rectangle, ellipse, polygon, star, line, arrow."],
            ["Text", "Creates a text block. Double-click starts editing."],
            ["Pen", "Draws a free stroke. Color and size live in the panel."],
          ],
        ),
        h2("draw", "Drawing"),
        p(
          "Pick a tool and drag on the canvas. A line or arrow runs from point to point. The pen writes while the button is held. Esc leaves the current mode and returns to select.",
        ),
        h2("media-tools", "Image tools"),
        p(
          "A selected photo can be cropped, replaced, cut out, upscaled, split into layers, and styled: blur, vignette, brightness, contrast, saturation, and color presets.",
        ),
      ],
      be: [
        h2("rail", "Панэль інструментаў"),
        p(
          "Ніжняя панэль пераключае рэжым холста. Пасля малявання фігуры ці тэксту рэдактар звычайна вяртаецца да вылучэння.",
        ),
        table(
          ["Інструмент", "Што робіць"],
          [
            ["Выбар", "Вылучае, рухае і маштабуе аб’екты."],
            ["Рука", "Рухае холст. Прабел часова ўключае панараму."],
            ["Выява", "Ставіць фота з прылады, з холста або з бібліятэкі."],
            ["Фрэйм", "Малюе новы слайд каруселі."],
            ["Секцыя", "Пазначае вобласць дошкі."],
            ["Фігура", "Прамавугольнік, эліпс, шматкутнік, зорка, лінія, стрэлка."],
            ["Тэкст", "Стварае тэкставы блок."],
            ["Пяро", "Малюе свабодны штрых."],
          ],
        ),
        h2("draw", "Як маляваць"),
        p(
          "Выберыце інструмент і працягніце па холсце. Esc здымае бягучы рэжым і вяртае выбар.",
        ),
        h2("media-tools", "Інструменты выявы"),
        p(
          "На вылучаным фота даступныя абрэзка, замена, выдаленне фону, upscale, падзел слаёў і эфекты.",
        ),
      ],
    },
  ),
  page(
    "selection",
    "canvas",
    t("Выделение и правка", "Selection and editing", "Вылучэнне і праўка"),
    t(
      "Как выделять, двигать, группировать и закреплять объекты.",
      "How to select, move, group, and pin objects.",
      "Як вылучаць, рухаць, групаваць і замацоўваць аб’екты.",
    ),
    {
      ru: [
        h2("select", "Выделение"),
        p(
          "Клик выделяет объект. Shift добавляет к выделению. Рамка выбора захватывает несколько объектов. Клик по пустому месту снимает выделение. Двойной клик по тексту входит в правку.",
        ),
        h2("move", "Движение и размер"),
        p(
          "Тяните объект, чтобы сдвинуть. Угловые ручки меняют размер. Объект внутри фрейма остаётся в координатах слайда.",
        ),
        h2("edit", "Правка"),
        ul([
          "Дублирование копирует выделение рядом.",
          "Группа держит несколько объектов вместе; разгруппировка возвращает их по отдельности.",
          "Удаление убирает выделение с холста.",
          "Отмена и повтор ходят по шагам этой сессии.",
        ]),
        h2("pin", "Закрепление и скрытие"),
        p(
          "Закреплённый объект не сдвигается случайным жестом. Скрытый объект остаётся в проекте и не рисуется на холсте. Оба состояния переключаются из меню объекта.",
        ),
        h2("across", "Правка на всех слайдах"),
        p(
          "Если объект несёт роль — заголовок, бренд, абзац, номер страницы, изображение или фон — редактор может предложить применить ту же правку на всех слайдах. Подтвердите, если карусель должна остаться единообразной.",
        ),
      ],
      en: [
        h2("select", "Selection"),
        p(
          "Click selects an object. Shift adds to the selection. A marquee catches several objects. Clicking empty canvas clears the selection. Double-clicking text enters edit mode.",
        ),
        h2("move", "Move and size"),
        p(
          "Drag an object to move it. Corner handles change size. An object inside a frame stays in that slide’s coordinates.",
        ),
        h2("edit", "Editing"),
        ul([
          "Duplicate copies the selection beside itself.",
          "A group keeps several objects together; ungroup returns them separately.",
          "Delete removes the selection from the canvas.",
          "Undo and redo walk this session’s steps.",
        ]),
        h2("pin", "Pin and hide"),
        p(
          "A pinned object does not move from a stray gesture. A hidden object stays in the project and is not drawn. Both states toggle from the object menu.",
        ),
        h2("across", "Edits across slides"),
        p(
          "If an object has a role — heading, brand, paragraph, page number, image, or fill — the editor may offer to apply the same edit on every slide. Confirm when the carousel should stay consistent.",
        ),
      ],
      be: [
        h2("select", "Вылучэнне"),
        p(
          "Клік вылучае аб’ект. Shift дадае да вылучэння. Рамка выбару захоплівае некалькі аб’ектаў. Клік па пустым месцы здымае вылучэнне.",
        ),
        h2("move", "Рух і памер"),
        p(
          "Цягніце аб’ект, каб зрушыць. Вуглавыя ручкі мяняюць памер.",
        ),
        h2("edit", "Праўка"),
        ul([
          "Дубляванне капіюе вылучэнне побач.",
          "Група трымае некалькі аб’ектаў разам.",
          "Выдаленне прыбірае вылучэнне з холста.",
          "Адмена і паўтор ходзяць па кроках гэтай сесіі.",
        ]),
        h2("pin", "Замацаванне і хаванне"),
        p(
          "Замацаваны аб’ект не зрушваецца выпадковым жэстам. Схаваны аб’ект застаецца ў праекце і не малюецца на холсце.",
        ),
        h2("across", "Праўка на ўсіх слайдах"),
        p(
          "Калі аб’ект мае ролю — загаловак, брэнд, абзац, нумар старонкі, выява або фон — рэдактар можа прапанаваць тую ж праўку на ўсіх слайдах.",
        ),
      ],
    },
  ),
  page(
    "text",
    "canvas",
    t("Текст", "Text", "Тэкст"),
    t(
      "Блоки текста, шрифт, выравнивание и списки.",
      "Text blocks, type, alignment, and lists.",
      "Блокі тэксту, шрыфт, выраўноўванне і спісы.",
    ),
    {
      ru: [
        h2("place", "Поставить текст"),
        p(
          "Инструмент «Текст» создаёт блок на холсте. Клик ставит строку, протяжка задаёт ширину. Чтобы править содержимое, дважды кликните блок или войдите в набор с клавиатуры, когда текст выделен.",
        ),
        h2("type", "Шрифт и набор"),
        p(
          "На выделенном тексте задаются семейство, начертание, кегль, межстрочный и межбуквенный интервал. Жирный, подчёркивание и зачёркивание переключаются отдельно. Регистр можно привести к заголовку, верхнему или нижнему.",
        ),
        h2("align", "Выравнивание и списки"),
        ul([
          "Слева, по центру, справа и по ширине.",
          "Маркированный и нумерованный список.",
          "Цвет текста идёт из панели стиля.",
        ]),
        h2("roles", "Роли на слайде"),
        p(
          "Заголовок, бренд, абзац и номер страницы могут быть связаны между слайдами. Правка такой роли предлагает обновить остальные кадры, чтобы карусель не разъехалась по кеглю и формулировке.",
        ),
        note(
          "Длинный текст лучше держать внутри фрейма с запасом от края. Обрезка слайда скрывает буквы, которые вышли за кадр.",
        ),
      ],
      en: [
        h2("place", "Place text"),
        p(
          "The Text tool creates a block on the canvas. A click places a line; a drag sets the width. Double-click the block to edit, or type while the text is selected.",
        ),
        h2("type", "Type and setting"),
        p(
          "Selected text has family, weight, size, line height, and letter spacing. Bold, underline, and strikethrough toggle on their own. Case can become title, upper, or lower.",
        ),
        h2("align", "Alignment and lists"),
        ul([
          "Left, center, right, and justify.",
          "Bulleted and numbered lists.",
          "Text color comes from the style panel.",
        ]),
        h2("roles", "Roles on a slide"),
        p(
          "A heading, brand, paragraph, or page number can stay linked across slides. Editing that role offers to update the other frames so size and wording stay aligned.",
        ),
        note(
          "Keep long copy inside the frame with room from the edge. Slide clipping hides letters that leave the frame.",
        ),
      ],
      be: [
        h2("place", "Паставіць тэкст"),
        p(
          "Інструмент «Тэкст» стварае блок на холсце. Каб правіць змест, двойчы клікіце блок.",
        ),
        h2("type", "Шрыфт і набор"),
        p(
          "На вылучаным тэксце задаюцца сямейства, накрэсленне, кегль, міжрадковы і міжлітарны інтэрвал.",
        ),
        h2("align", "Выраўноўванне і спісы"),
        ul([
          "Злева, па цэнтры, справа і па шырыні.",
          "Маркіраваны і нумараваны спіс.",
          "Колер тэксту ідзе з панэлі стылю.",
        ]),
        h2("roles", "Ролі на слайдзе"),
        p(
          "Загаловак, брэнд, абзац і нумар старонкі могуць быць звязаны паміж слайдамі.",
        ),
        note(
          "Доўгі тэкст лепш трымаць унутры фрэйма з запасам ад краю.",
        ),
      ],
    },
  ),
  page(
    "media",
    "canvas",
    t("Изображения и медиа", "Images and media", "Выявы і медыя"),
    t(
      "Фото, замена, фон, видео, звук и обработка кадра.",
      "Photos, replace, backgrounds, video, audio, and image processing.",
      "Фота, замена, фон, відэа, гук і апрацоўка кадра.",
    ),
    {
      ru: [
        h2("place", "Поставить изображение"),
        p(
          "Загрузите файл, перетащите его на холст или вставьте из буфера. Изображение можно взять с холста и из библиотеки студии. Коннекторы Google Drive и Pinterest, если подключены, дают read-only импорт выбранных файлов и пинов.",
        ),
        h2("fit", "Посадка в слайд"),
        p(
          "Фото внутри фрейма обрезается краем слайда. Тяните кадр, чтобы выбрать композицию. Фон-картинка кроет весь фрейм и лежит под текстом и объектами.",
        ),
        h2("replace", "Замена и обработка"),
        ul([
          "Заменить фото сохраняет место и размер блока.",
          "Обрезка задаёт видимую область.",
          "Удаление фона оставляет объект на прозрачном поле.",
          "Upscale поднимает разрешение выделенного кадра.",
          "Разделение слоёв разбирает картинку на отдельные объекты, когда инструмент доступен.",
        ]),
        h2("fx", "Эффекты"),
        p(
          "Блюр, виньетка, яркость, контраст и насыщенность правят выделенное фото. Пресеты ч/б, сепия, винтаж и Polaroid ставят готовый вид. Эффект можно снять пресетом «Нет».",
        ),
        h2("av", "Видео и звук"),
        p(
          "На холст можно загрузить видео и аудио. Воспроизведение, пауза и звук управляются с объекта. Скачать медиа можно из того же меню.",
        ),
      ],
      en: [
        h2("place", "Place an image"),
        p(
          "Upload a file, drop it on the canvas, or paste from the clipboard. An image can also come from the canvas and the studio library. Google Drive and Pinterest, when connected, give read-only import of files and pins you choose.",
        ),
        h2("fit", "Fitting a slide"),
        p(
          "A photo inside a frame is clipped to the slide edge. Drag the crop to choose the composition. A background image covers the whole frame and sits under type and objects.",
        ),
        h2("replace", "Replace and process"),
        ul([
          "Replace photo keeps the block’s place and size.",
          "Crop sets the visible area.",
          "Background removal leaves the subject on a clear field.",
          "Upscale raises the resolution of the selected frame.",
          "Layer split breaks an image into separate objects when the tool is available.",
        ]),
        h2("fx", "Effects"),
        p(
          "Blur, vignette, brightness, contrast, and saturation edit the selected photo. Grayscale, sepia, vintage, and Polaroid presets apply a finished look. The None preset clears the effect.",
        ),
        h2("av", "Video and audio"),
        p(
          "Video and audio can be uploaded to the canvas. Play, pause, and mute live on the object. Download is in the same menu.",
        ),
      ],
      be: [
        h2("place", "Паставіць выяву"),
        p(
          "Загрузіце файл, перацягніце яго на холст або ўстаўце з буфера. Выяву можна ўзяць з холста і з бібліятэкі студыі.",
        ),
        h2("fit", "Пасадка ў слайд"),
        p(
          "Фота ўнутры фрэйма абразаецца краем слайда. Фон-выява крые ўвесь фрэйм і ляжыць пад тэкстам.",
        ),
        h2("replace", "Замена і апрацоўка"),
        ul([
          "Замяніць фота захоўвае месца і памер блока.",
          "Абрэзка задае бачную вобласць.",
          "Выдаленне фону пакідае аб’ект на празрыстым полі.",
          "Upscale падымае раздзяляльнасць.",
          "Падзел слаёў разбірае карцінку на асобныя аб’екты.",
        ]),
        h2("fx", "Эфекты"),
        p(
          "Блюр, віньетка, яркасць, кантраст і насычанасць правяць вылучанае фота.",
        ),
        h2("av", "Відэа і гук"),
        p(
          "На холст можна загрузіць відэа і аўдыё. Прайграванне, паўза і гук кіруюцца з аб’екта.",
        ),
      ],
    },
  ),
  page(
    "layers",
    "canvas",
    t("Слои и секции", "Layers and sections", "Слаі і секцыі"),
    t(
      "Порядок объектов, секции доски и закрепление.",
      "Object order, board sections, and pinning.",
      "Парадак аб’ектаў, секцыі дошкі і замацаванне.",
    ),
    {
      ru: [
        h2("stack", "Порядок слоёв"),
        p(
          "Объект, созданный позже, обычно лежит выше. Порядок важен внутри фрейма: текст должен оставаться над фото, а декор — под заголовком, если так задумана композиция. Перестановка идёт через меню объекта и панель слоёв.",
        ),
        h2("panel", "Панель слоёв"),
        p(
          "Список слоёв показывает объекты текущего контекста. Выберите строку, чтобы выделить объект на холсте, даже если его закрывает другой кадр. Скрытие и закрепление видны в том же списке.",
        ),
        h2("section", "Секции"),
        p(
          "Секция — рамка вокруг области холста. Ею удобно отделить референсы от карусели или собрать черновики. Секция не заменяет фрейм и не становится слайдом экспорта.",
        ),
        h2("clip", "Обрезка фреймом"),
        p(
          "Содержимое слайда рисуется внутри фрейма. Объект, наполовину вынесенный за край, на превью и в экспорте виден только внутренней частью. Чтобы показать объект целиком, верните его в кадр.",
        ),
      ],
      en: [
        h2("stack", "Layer order"),
        p(
          "An object created later usually sits above. Order matters inside a frame: type should stay above a photo, and ornament below a heading, when that is the composition. Reordering lives in the object menu and the layers panel.",
        ),
        h2("panel", "Layers panel"),
        p(
          "The layer list shows objects in the current context. Pick a row to select the object on the canvas, even if another plate covers it. Hidden and pinned states show in the same list.",
        ),
        h2("section", "Sections"),
        p(
          "A section is a frame around a canvas area. Use it to separate references from the carousel or to park drafts. A section does not replace a frame and does not become an export slide.",
        ),
        h2("clip", "Frame clipping"),
        p(
          "Slide content draws inside the frame. An object half outside the edge shows only its inner part in preview and export. Move it back into the frame to show it whole.",
        ),
      ],
      be: [
        h2("stack", "Парадак слаёў"),
        p(
          "Аб’ект, створаны пазней, звычайна ляжыць вышэй. Парадак важны ўнутры фрэйма: тэкст павінен заставацца над фота.",
        ),
        h2("panel", "Панэль слаёў"),
        p(
          "Спіс слаёў паказвае аб’екты бягучага кантэксту. Выберыце радок, каб вылучыць аб’ект на холсце.",
        ),
        h2("section", "Секцыі"),
        p(
          "Секцыя — рамка вакол вобласці холста. Секцыя не замяняе фрэйм і не становіцца слайдам экспарту.",
        ),
        h2("clip", "Абрэзка фрэймам"),
        p(
          "Змест слайда малюецца ўнутры фрэйма. Аб’ект напалову за краем на прэв’ю бачны толькі ўнутранай часткай.",
        ),
      ],
    },
  ),
  page(
    "navigation",
    "canvas",
    t("Навигация", "Navigation", "Навігацыя"),
    t(
      "Зум, панорама, вписывание и переход между слайдами.",
      "Zoom, pan, fit, and moving between slides.",
      "Зум, панарама, упісванне і пераход паміж слайдамі.",
    ),
    {
      ru: [
        h2("zoom", "Масштаб"),
        p(
          "Колесо меняет зум. Отдельные команды приближают, отдаляют и возвращают масштаб. «Вписать в экран» показывает рабочие фреймы целиком, чтобы не искать ленту вручную.",
        ),
        h2("pan", "Панорама"),
        p(
          "Пробел и перетаскивание двигают доску. То же делает инструмент «Рука», зажатое колесо и Shift с перетаскиванием. Панорама не меняет объекты.",
        ),
        h2("slides", "Между слайдами"),
        p(
          "Листайте ленту, чтобы перейти к соседнему фрейму и подогнать вид под него. Выделение фрейма тоже ведёт взгляд к слайду. После генерации холст обычно встаёт на собранную карусель.",
        ),
        h2("chrome", "Панели"),
        p(
          "Чат справа можно скрыть, холст — развернуть. Так остаётся больше места для точной посадки текста и фото.",
        ),
      ],
      en: [
        h2("zoom", "Zoom"),
        p(
          "The wheel changes zoom. Separate commands zoom in, zoom out, and reset the scale. Zoom to fit shows the working frames as a whole so you do not hunt for the strip.",
        ),
        h2("pan", "Pan"),
        p(
          "Space and drag move the board. The Hand tool, a held wheel, and Shift-drag do the same. Panning does not move objects.",
        ),
        h2("slides", "Between slides"),
        p(
          "Step the strip to move to the neighboring frame and fit the view to it. Selecting a frame also brings the slide into view. After generation the canvas usually settles on the built carousel.",
        ),
        h2("chrome", "Panels"),
        p(
          "Chat on the right can hide, and the canvas can expand. That leaves more room for placing type and photos precisely.",
        ),
      ],
      be: [
        h2("zoom", "Маштаб"),
        p(
          "Кола мяняе зум. Асобныя каманды набліжаюць, аддаляюць і вяртаюць маштаб. «Упісаць у экран» паказвае працоўныя фрэймы цалкам.",
        ),
        h2("pan", "Панарама"),
        p(
          "Прабел і перацягванне рухаюць дошку. Тое ж робіць інструмент «Рука». Панарама не мяняе аб’екты.",
        ),
        h2("slides", "Паміж слайдамі"),
        p(
          "Гартайце стужку, каб перайсці да суседняга фрэйма. Вылучэнне фрэйма таксама вядзе погляд да слайда.",
        ),
        h2("chrome", "Панэлі"),
        p(
          "Чат справа можна схаваць, холст — разгарнуць.",
        ),
      ],
    },
  ),
  page(
    "chat",
    "work",
    t("Чат и генерация", "Chat and generation", "Чат і генерацыя"),
    t(
      "Как выбрать формат, собрать карусель и править её в чате.",
      "How to choose a format, build a carousel, and edit it in chat.",
      "Як выбраць фармат, сабраць карусель і правіць яе ў чаце.",
    ),
    {
      ru: [
        h2("formats", "Выбор формата"),
        p(
          "Введите / в поле сообщения и выберите, что создать: карусель, презентацию, рилс, рекламу, пост, изображение или видео. Затем опишите задачу.",
        ),
        h2("generate", "Собрать карусель"),
        p(
          "Выберите «Карусель» и опишите тему. Редактор может уточнить число слайдов и бренд. Готовые слайды появятся на холсте, где их можно сразу отредактировать.",
        ),
        h2("edit", "Правка запросом"),
        p(
          "Выделите слайд, фото или текст и напишите, что изменить: заменить фото, переоформить слайд, поменять цвет. Запрос работает вместе с ручной правкой, а не вместо неё.",
        ),
        h2("credits", "Генерации"),
        p(
          "В шапке видно, сколько генераций осталось. Если модель не собрала карусель, повторите запрос или выберите другой вариант модели.",
        ),
        note(
          "Чужая публичная работа открывается только для просмотра исходника. Своя версия генерируется отдельно и оригинал не переписывает.",
        ),
      ],
      en: [
        h2("formats", "Choosing a format"),
        p(
          "Type / in the message field and choose what to create: a carousel, presentation, reel, ad, post, image, or video. Then describe what you need.",
        ),
        h2("generate", "Build a carousel"),
        p(
          "Choose Carousel and describe your topic. The editor may ask about slide count and branding. You can edit the slides as soon as they appear on the canvas.",
        ),
        h2("edit", "Edit with a request"),
        p(
          "Select a slide, photo, or text and say what to change: replace a photo, restyle a slide, recolor an object. A request works with hand edits, not instead of them.",
        ),
        h2("credits", "Generations"),
        p(
          "The header shows how many generations remain. If a model does not build the carousel, retry or pick another model.",
        ),
        note(
          "Someone else’s public work opens for viewing the source. Your version is generated separately and does not rewrite the original.",
        ),
      ],
      be: [
        h2("formats", "Выбар фармату"),
        p(
          "Увядзіце / у полі паведамлення і выберыце, што стварыць: карусель, прэзентацыю, рылс, рэкламу, пост, выяву або відэа. Затым апішыце задачу.",
        ),
        h2("generate", "Сабраць карусель"),
        p(
          "Выберыце «Карусель» і апішыце тэму. Рэдактар можа ўдакладніць колькасць слайдаў і брэнд. Гатовыя слайды з’явяцца на палатне, дзе іх можна адразу адрэдагаваць.",
        ),
        h2("edit", "Праўка запытам"),
        p(
          "Вылучыце слайд, фота або тэкст і напішыце, што змяніць. Запыт працуе разам з ручной праўкай.",
        ),
        h2("credits", "Генерацыі"),
        p(
          "У шапцы відаць, колькі генерацый засталося.",
        ),
        note(
          "Чужая публічная праца адкрываецца для прагляду. Свая версія генеруецца асобна.",
        ),
      ],
    },
  ),
  page(
    "export",
    "work",
    t("Экспорт и публикация", "Export and publish", "Экспарт і публікацыя"),
    t(
      "PNG, ZIP, ссылка и публичная карточка.",
      "PNG, ZIP, a share link, and the public card.",
      "PNG, ZIP, спасылка і публічная картка.",
    ),
    {
      ru: [
        h2("save", "Сохранение"),
        p(
          "Сохраните канвас из шапки. Автосохранение пишет проект во время работы. Если сеть оборвалась, проверьте статус и сохраните ещё раз перед экспортом.",
        ),
        h2("files", "Файлы"),
        p(
          "Экспорт собирает слайды в PNG. Несколько кадров скачиваются архивом ZIP. Каждый файл — целый фрейм: фон слайда и объекты внутри него.",
        ),
        h2("share", "Ссылка"),
        p(
          "Ссылка для шаринга открывает проект тем, кому вы её дали, в рамках настроек доступа. Публикация в сообществе — отдельный шаг.",
        ),
        h2("publish", "Публикация"),
        ul([
          "Укажите название, категорию, описание и ключевые моменты.",
          "Первый слайд становится обложкой карточки в ленте.",
          "Повторная публикация обновляет превью и карточку.",
          "Другие люди открывают копию и делают ремикс, исходник остаётся вашим.",
        ]),
        note(
          "Перед публикацией откройте превью: проверьте край первого слайда, читаемость текста и порядок кадров.",
        ),
      ],
      en: [
        h2("save", "Saving"),
        p(
          "Save the canvas from the header. Autosave writes the project while you work. If the network dropped, check the status and save again before export.",
        ),
        h2("files", "Files"),
        p(
          "Export builds slides as PNG. Several frames download as a ZIP. Each file is the whole frame: the slide fill and the objects inside it.",
        ),
        h2("share", "Link"),
        p(
          "A share link opens the project for people you give it to, within the access settings. Publishing to the community is a separate step.",
        ),
        h2("publish", "Publishing"),
        ul([
          "Set a title, category, description, and key moments.",
          "The first slide becomes the feed card cover.",
          "Publishing again updates the preview and the card.",
          "Other people open a copy and remix it; the source stays yours.",
        ]),
        note(
          "Open the preview before publishing: check the first-slide edge, type readability, and frame order.",
        ),
      ],
      be: [
        h2("save", "Захаванне"),
        p(
          "Захавайце канвас з шапкі. Аўтазахаванне піша праект падчас працы.",
        ),
        h2("files", "Файлы"),
        p(
          "Экспарт збірае слайды ў PNG. Некалькі кадраў спампоўваюцца архівам ZIP. Кожны файл — цэлы фрэйм.",
        ),
        h2("share", "Спасылка"),
        p(
          "Спасылка для шарынгу адкрывае праект тым, каму вы яе далі. Публікацыя ў супольнасці — асобны крок.",
        ),
        h2("publish", "Публікацыя"),
        ul([
          "Пазначце назву, катэгорыю, апісанне і ключавыя моманты.",
          "Першы слайд становіцца вокладкай карткі.",
          "Паўторная публікацыя абнаўляе прэв’ю і картку.",
          "Іншыя людзі адкрываюць копію і робяць рэмікс.",
        ]),
        note(
          "Перад публікацыяй адкрыйце прэв’ю: праверце край першага слайда і парадак кадраў.",
        ),
      ],
    },
  ),
  page(
    "shortcuts",
    "work",
    t("Горячие клавиши", "Keyboard shortcuts", "Гарачыя клавішы"),
    t(
      "Основные сочетания холста бесконечного редактора.",
      "Core shortcuts for the infinite editor canvas.",
      "Асноўныя спалучэнні холста бясконцага рэдактара.",
    ),
    {
      ru: [
        h2("tools", "Инструменты"),
        table(
          ["Клавиша", "Действие"],
          [
            ["V", "Выделение"],
            ["H", "Рука"],
            ["F", "Фрейм"],
            ["R", "Прямоугольник"],
            ["O", "Эллипс"],
            ["L", "Линия"],
            ["Shift + L", "Стрелка"],
            ["T", "Текст"],
            ["P", "Перо"],
            ["Esc", "Снять режим и выделение"],
          ],
        ),
        h2("canvas", "Холст"),
        table(
          ["Клавиша", "Действие"],
          [
            ["Пробел", "Панорама"],
            ["Shift", "Панорама"],
            ["Колесо мыши", "Панорама"],
            ["Ctrl / ⌘ + +", "Приблизить"],
            ["Ctrl / ⌘ + −", "Отдалить"],
            ["Ctrl / ⌘ + 0", "Зум 100%"],
            ["Shift + 1", "Вписать в экран"],
          ],
        ),
        h2("edit", "Редактирование"),
        table(
          ["Клавиша", "Действие"],
          [
            ["Ctrl / ⌘ + Z", "Отменить"],
            ["Ctrl / ⌘ + Shift + Z", "Повторить"],
            ["Ctrl / ⌘ + D", "Дублировать"],
            ["Ctrl / ⌘ + G", "Сгруппировать"],
            ["Ctrl / ⌘ + Shift + G", "Разгруппировать"],
            ["Ctrl / ⌘ + C", "Копировать"],
            ["Ctrl / ⌘ + X", "Вырезать"],
            ["Ctrl / ⌘ + V", "Вставить"],
            ["Ctrl / ⌘ + A", "Выделить все фреймы"],
            ["Ctrl / ⌘ + ]", "На слой выше"],
            ["Ctrl / ⌘ + [", "На слой ниже"],
            ["Delete / Backspace", "Удалить"],
          ],
        ),
        note(
          "На macOS вместо Ctrl используйте ⌘. Если фокус в поле чата или в правке текста, холст не перехватывает набор.",
        ),
      ],
      en: [
        h2("tools", "Tools"),
        table(
          ["Key", "Action"],
          [
            ["V", "Select"],
            ["H", "Hand"],
            ["F", "Frame"],
            ["R", "Rectangle"],
            ["O", "Ellipse"],
            ["L", "Line"],
            ["Shift + L", "Arrow"],
            ["T", "Text"],
            ["P", "Pen"],
            ["Esc", "Clear mode and selection"],
          ],
        ),
        h2("canvas", "Canvas"),
        table(
          ["Key", "Action"],
          [
            ["Space", "Pan"],
            ["Shift", "Pan"],
            ["Middle mouse", "Pan"],
            ["Ctrl / ⌘ + +", "Zoom in"],
            ["Ctrl / ⌘ + −", "Zoom out"],
            ["Ctrl / ⌘ + 0", "Zoom 100%"],
            ["Shift + 1", "Zoom to fit"],
          ],
        ),
        h2("edit", "Editing"),
        table(
          ["Key", "Action"],
          [
            ["Ctrl / ⌘ + Z", "Undo"],
            ["Ctrl / ⌘ + Shift + Z", "Redo"],
            ["Ctrl / ⌘ + D", "Duplicate"],
            ["Ctrl / ⌘ + G", "Group"],
            ["Ctrl / ⌘ + Shift + G", "Ungroup"],
            ["Ctrl / ⌘ + C", "Copy"],
            ["Ctrl / ⌘ + X", "Cut"],
            ["Ctrl / ⌘ + V", "Paste"],
            ["Ctrl / ⌘ + A", "Select all frames"],
            ["Ctrl / ⌘ + ]", "Bring forward"],
            ["Ctrl / ⌘ + [", "Send backward"],
            ["Delete / Backspace", "Delete"],
          ],
        ),
        note(
          "On macOS use ⌘ instead of Ctrl. While focus is in chat or text edit, the canvas does not steal typing.",
        ),
      ],
      be: [
        h2("tools", "Інструменты"),
        table(
          ["Клавіша", "Дзеянне"],
          [
            ["V", "Вылучэнне"],
            ["H", "Рука"],
            ["F", "Фрэйм"],
            ["R", "Прамавугольнік"],
            ["O", "Эліпс"],
            ["L", "Лінія"],
            ["Shift + L", "Стрэлка"],
            ["T", "Тэкст"],
            ["P", "Пяро"],
            ["Esc", "Зняць рэжым і вылучэнне"],
          ],
        ),
        h2("canvas", "Холст"),
        table(
          ["Клавіша", "Дзеянне"],
          [
            ["Прабел", "Панарама"],
            ["Shift", "Панарама"],
            ["Кола мышы", "Панарама"],
            ["Ctrl / ⌘ + +", "Наблізіць"],
            ["Ctrl / ⌘ + −", "Аддаліць"],
            ["Ctrl / ⌘ + 0", "Зум 100%"],
            ["Shift + 1", "Упісаць у экран"],
          ],
        ),
        h2("edit", "Рэдагаванне"),
        table(
          ["Клавіша", "Дзеянне"],
          [
            ["Ctrl / ⌘ + Z", "Адмяніць"],
            ["Ctrl / ⌘ + Shift + Z", "Паўтарыць"],
            ["Ctrl / ⌘ + D", "Дубляваць"],
            ["Ctrl / ⌘ + G", "Згрупаваць"],
            ["Ctrl / ⌘ + Shift + G", "Разгрупаваць"],
            ["Ctrl / ⌘ + C", "Капіяваць"],
            ["Ctrl / ⌘ + X", "Выразаць"],
            ["Ctrl / ⌘ + V", "Уставіць"],
            ["Ctrl / ⌘ + A", "Вылучыць усе фрэймы"],
            ["Ctrl / ⌘ + ]", "На слой вышэй"],
            ["Ctrl / ⌘ + [", "На слой ніжэй"],
            ["Delete / Backspace", "Выдаліць"],
          ],
        ),
        note(
          "На macOS замест Ctrl выкарыстоўвайце ⌘. Калі фокус у полі чата або ў праўцы тэксту, холст не перахоплівае набор.",
        ),
      ],
    },
  ),
  page(
    "mcp",
    "work",
    t("Настройка MCP-сервера", "Set up the MCP server", "Налады MCP-сервера"),
    t(
      "Подключите Cursor, Claude, Codex, v0 или другой MCP-клиент к Deckva. Сервер доступен на любом аккаунте.",
      "Connect Cursor, Claude, Codex, v0, or another MCP client to Deckva. The server is available on every account.",
      "Падключыце Cursor, Claude, Codex, v0 ці іншы MCP-кліент да Deckva. Сервер даступны на любым акаўнце.",
    ),
    {
      ru: [
        p("MCP-сервер Deckva даёт любому клиенту с Model Context Protocol инструменты студии: список каруселей, бренд-киты и генерацию. Адрес один: https://deckva.by/api/mcp. Авторизация — токен в заголовке Authorization: Bearer."),
        h2("quick", "Коротко"),
        ul([
          "Адрес сервера: https://deckva.by/api/mcp",
          "MCP доступен на любом аккаунте, отдельный тариф не нужен.",
          "Создайте токен в студии → MCP. Он показывается один раз.",
          "Клиент должен уметь слать свой заголовок Authorization. Одного URL недостаточно.",
        ]),
        note("Токен храните как пароль. Не кладите его в публичный репозиторий и не передавайте в query-строке URL."),
        h2("tools", "Инструменты"),
        ul([
          "deckva_list_canvases — список каруселей",
          "deckva_get_canvas — карусель и ссылка в редактор",
          "deckva_create_canvas — пустой холст",
          "deckva_list_brand_kits — бренд-киты",
          "deckva_generate_carousel — генерация в рамках лимита аккаунта",
        ]),
        h2("start", "С чего начать"),
        ul([
          "Откройте студию → MCP и создайте токен.",
          "Выберите клиент: Cursor, Claude, Codex, v0 или другой MCP-клиент с заголовками.",
          "Вставьте адрес сервера и токен так, как описано ниже.",
          "Попросите модель вызвать deckva_list_canvases — это дешёвая проверка связи.",
        ]),
        h2("cursor", "Cursor"),
        p("Откройте Settings → Tools & MCP или файл mcp.json: ~/.cursor/mcp.json для всех проектов, .cursor/mcp.json — для одного. Вставьте конфиг и подставьте токен. Можно держать токен в переменной окружения: Bearer ${env:DECKVA_MCP_TOKEN}."),
        pre(`{
  "mcpServers": {
    "deckva": {
      "url": "https://deckva.by/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_DECKVA_TOKEN"
      }
    }
  }
}`),
        p("Сохраните файл и включите сервер в списке MCP. Инструменты Deckva появятся у агента."),
        h2("claude", "Claude"),
        p("В Claude откройте Settings → Connectors → Add custom connector. Укажите URL https://deckva.by/api/mcp и добавьте заголовок Authorization со значением Bearer и токеном. Claude отправляет значение как есть, поэтому слово Bearer и пробел обязательны."),
        p("Если в вашей сборке Claude Desktop нет поля заголовка, подключите сервер через mcp-remote в claude_desktop_config.json. Нужен Node.js. На Windows пробел после двоеточия в args ломает заголовок, поэтому токен лежит в env."),
        pre(`{
  "mcpServers": {
    "deckva": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://deckva.by/api/mcp", "--header", "Authorization:\${AUTH_HEADER}"],
      "env": { "AUTH_HEADER": "Bearer YOUR_DECKVA_TOKEN" }
    }
  }
}`),
        h2("codex", "Codex"),
        p("Codex читает ~/.codex/config.toml. Добавьте таблицу сервера и передайте токен через переменную окружения DECKVA_MCP_TOKEN — в файл попадает только имя переменной."),
        pre(`[mcp_servers.deckva]
url = "https://deckva.by/api/mcp"
bearer_token_env_var = "DECKVA_MCP_TOKEN"`),
        h2("v0", "v0"),
        p("В чате v0 откройте меню + → MCPs → свой сервер. URL: https://deckva.by/api/mcp. Тип авторизации: Bearer Token, значение — токен Deckva без слова Bearer, если поле само добавляет схему. Если v0 просит полный заголовок, укажите Authorization: Bearer YOUR_DECKVA_TOKEN."),
        h2("chatgpt", "ChatGPT"),
        p("Свой MCP в ChatGPT добавляется как плагин: URL сервера и способ входа. Сейчас интерфейс ChatGPT умеет OAuth или вход без авторизации и не отправляет постоянный заголовок Authorization. Сервер Deckva без Bearer-токена отвечает 401, поэтому этот путь для ChatGPT пока закрыт."),
        p("Чтобы вызывать Deckva из моделей OpenAI, используйте Responses API: в описании MCP-инструмента передайте server_url и headers.Authorization. Либо подключите тот же сервер в Cursor, Claude, Codex или v0."),
        pre(`{
  "type": "mcp",
  "server_label": "deckva",
  "server_url": "https://deckva.by/api/mcp",
  "headers": {
    "Authorization": "Bearer YOUR_DECKVA_TOKEN"
  }
}`),
        h2("other", "Другие нейросети и клиенты"),
        p("Подойдёт любой клиент, который ходит на Streamable HTTP MCP и умеет слать заголовок. Минимальный запрос:"),
        pre(`POST https://deckva.by/api/mcp
Authorization: Bearer YOUR_DECKVA_TOKEN
Content-Type: application/json
Accept: application/json, text/event-stream

{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"my-client","version":"1.0"}}}`),
        ul([
          "Claude Code: claude mcp add --transport http deckva https://deckva.by/api/mcp --header \"Authorization: Bearer YOUR_DECKVA_TOKEN\"",
          "Если клиент понимает только локальный stdio, поставьте мост mcp-remote и тот же заголовок.",
          "Клиент без поля заголовка и без OAuth к Deckva не подключится.",
        ]),
        h2("client", "Deckva как клиент"),
        p("В студии → MCP можно добавить свой HTTPS MCP-сервер. Deckva читает tools, resources и prompts. При генерации карусели вызываются безопасные read-only инструменты, короткий контекст попадает в сборку."),
        h2("errors", "Если не подключается"),
        ul([
          "401 — нет заголовка, токен отозван или клиент отправил пустое значение вместо токена.",
          "После правки конфига полностью перезапустите клиент.",
          "Проверьте связь curl-запросом initialize с тем же Bearer-токеном.",
        ]),
      ],
      en: [
        p("The Deckva MCP server gives any Model Context Protocol client the studio tools: carousel lists, brand kits, and generation. The URL is https://deckva.by/api/mcp. Auth is a token in the Authorization: Bearer header."),
        h2("quick", "Quick reference"),
        ul([
          "Server URL: https://deckva.by/api/mcp",
          "MCP is available on every account. No separate plan is required.",
          "Create a token in Studio → MCP. It is shown once.",
          "The client must send its own Authorization header. The URL alone is not enough.",
        ]),
        note("Store the token like a password. Do not commit it, and do not put it in a URL query string."),
        h2("tools", "Tools"),
        ul([
          "deckva_list_canvases — list carousels",
          "deckva_get_canvas — carousel and editor link",
          "deckva_create_canvas — empty canvas",
          "deckva_list_brand_kits — brand kits",
          "deckva_generate_carousel — generate within the account limit",
        ]),
        h2("start", "Getting started"),
        ul([
          "Open Studio → MCP and create a token.",
          "Pick a client: Cursor, Claude, Codex, v0, or another MCP client that can send headers.",
          "Add the server URL and the token as described below.",
          "Ask the model to call deckva_list_canvases — a cheap connection check.",
        ]),
        h2("cursor", "Cursor"),
        p("Open Settings → Tools & MCP, or edit mcp.json: ~/.cursor/mcp.json for every project, .cursor/mcp.json for one workspace. Paste the config and replace the token. You can keep the token in an environment variable: Bearer ${env:DECKVA_MCP_TOKEN}."),
        pre(`{
  "mcpServers": {
    "deckva": {
      "url": "https://deckva.by/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_DECKVA_TOKEN"
      }
    }
  }
}`),
        p("Save the file and enable the server in the MCP list. Deckva tools then appear for the agent."),
        h2("claude", "Claude"),
        p("In Claude open Settings → Connectors → Add custom connector. Set the URL to https://deckva.by/api/mcp and add an Authorization header whose value is Bearer plus the token. Claude sends the value as entered, so the word Bearer and the space are required."),
        p("If your Claude Desktop build has no header field, bridge the server with mcp-remote in claude_desktop_config.json. Node.js is required. On Windows a space after the colon in args breaks the header, so the token lives in env."),
        pre(`{
  "mcpServers": {
    "deckva": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://deckva.by/api/mcp", "--header", "Authorization:\${AUTH_HEADER}"],
      "env": { "AUTH_HEADER": "Bearer YOUR_DECKVA_TOKEN" }
    }
  }
}`),
        h2("codex", "Codex"),
        p("Codex reads ~/.codex/config.toml. Add a server table and pass the token through the DECKVA_MCP_TOKEN environment variable — the file stores only the variable name."),
        pre(`[mcp_servers.deckva]
url = "https://deckva.by/api/mcp"
bearer_token_env_var = "DECKVA_MCP_TOKEN"`),
        h2("v0", "v0"),
        p("In a v0 chat open + → MCPs → custom server. URL: https://deckva.by/api/mcp. Auth: Bearer Token. Paste the Deckva token without the word Bearer if the field adds the scheme itself. If v0 asks for a full header, use Authorization: Bearer YOUR_DECKVA_TOKEN."),
        h2("chatgpt", "ChatGPT"),
        p("A custom MCP server in ChatGPT is added as a plugin: server URL and a sign-in method. The ChatGPT UI currently supports OAuth or no authentication, and it does not send a fixed Authorization header. Deckva answers 401 without a Bearer token, so this path is closed for ChatGPT for now."),
        p("To call Deckva from OpenAI models, use the Responses API and pass server_url plus headers.Authorization on the MCP tool. Or connect the same server in Cursor, Claude, Codex, or v0."),
        pre(`{
  "type": "mcp",
  "server_label": "deckva",
  "server_url": "https://deckva.by/api/mcp",
  "headers": {
    "Authorization": "Bearer YOUR_DECKVA_TOKEN"
  }
}`),
        h2("other", "Other models and clients"),
        p("Any client that speaks Streamable HTTP MCP and can send a header will work. A minimal request:"),
        pre(`POST https://deckva.by/api/mcp
Authorization: Bearer YOUR_DECKVA_TOKEN
Content-Type: application/json
Accept: application/json, text/event-stream

{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"my-client","version":"1.0"}}}`),
        ul([
          "Claude Code: claude mcp add --transport http deckva https://deckva.by/api/mcp --header \"Authorization: Bearer YOUR_DECKVA_TOKEN\"",
          "If the client only speaks local stdio, run the mcp-remote bridge with the same header.",
          "A client with neither a header field nor OAuth cannot connect to Deckva.",
        ]),
        h2("client", "Deckva as a client"),
        p("In Studio → MCP you can add your own HTTPS MCP server. Deckva reads tools, resources, and prompts. While a carousel is generated, safe read-only tools run and a short context is passed into the build."),
        h2("errors", "If it does not connect"),
        ul([
          "401 — missing header, revoked token, or the client sent an empty value instead of the token.",
          "Fully restart the client after editing its config.",
          "Check the token with an initialize curl request and the same Bearer header.",
        ]),
      ],
      be: [
        p("MCP-сервер Deckva дае любому кліенту з Model Context Protocol інструменты студыі: спіс каруселяў, брэнд-кіты і генерацыю. Адрас адзін: https://deckva.by/api/mcp. Аўтарызацыя — токен у загалоўку Authorization: Bearer."),
        h2("quick", "Коратка"),
        ul([
          "Адрас сервера: https://deckva.by/api/mcp",
          "MCP даступны на любым акаўнце, асобны тарыф не патрэбны.",
          "Стварыце токен у студыі → MCP. Ён паказваецца адзін раз.",
          "Кліент павінен умець слаць свой загаловак Authorization. Аднаго URL недастаткова.",
        ]),
        note("Токен захоўвайце як пароль. Не кладзіце яго ў публічны рэпазіторый і не перадавайце ў query-радку URL."),
        h2("tools", "Інструменты"),
        ul([
          "deckva_list_canvases — спіс каруселяў",
          "deckva_get_canvas — карусель і спасылка ў рэдактар",
          "deckva_create_canvas — пусты холст",
          "deckva_list_brand_kits — брэнд-кіты",
          "deckva_generate_carousel — генерацыя ў межах ліміту акаўнта",
        ]),
        h2("start", "З чаго пачаць"),
        ul([
          "Адкрыйце студыю → MCP і стварыце токен.",
          "Выберыце кліент: Cursor, Claude, Codex, v0 ці іншы MCP-кліент з загалоўкамі.",
          "Устаўце адрас сервера і токен так, як апісана ніжэй.",
          "Папрасіце мадэль выклікаць deckva_list_canvases — так правяраецца сувязь.",
        ]),
        h2("cursor", "Cursor"),
        p("Адкрыйце Settings → Tools & MCP або файл mcp.json: ~/.cursor/mcp.json для ўсіх праектаў, .cursor/mcp.json — для аднаго. Устаўце канфіг і падстаўце токен. Можна трымаць токен у зменнай асяроддзя: Bearer ${env:DECKVA_MCP_TOKEN}."),
        pre(`{
  "mcpServers": {
    "deckva": {
      "url": "https://deckva.by/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_DECKVA_TOKEN"
      }
    }
  }
}`),
        p("Захавайце файл і ўключыце сервер у спісе MCP. Інструменты Deckva з’явяцца ў агента."),
        h2("claude", "Claude"),
        p("У Claude адкрыйце Settings → Connectors → Add custom connector. Пакажыце URL https://deckva.by/api/mcp і дадайце загаловак Authorization са значэннем Bearer і токенам. Claude адпраўляе значэнне як ёсць, таму слова Bearer і прабел абавязковыя."),
        p("Калі ў вашай зборцы Claude Desktop няма поля загалоўка, падключыце сервер праз mcp-remote у claude_desktop_config.json. Патрэбны Node.js. На Windows прабел пасля двукроп’я ў args ламае загаловак, таму токен ляжыць у env."),
        pre(`{
  "mcpServers": {
    "deckva": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://deckva.by/api/mcp", "--header", "Authorization:\${AUTH_HEADER}"],
      "env": { "AUTH_HEADER": "Bearer YOUR_DECKVA_TOKEN" }
    }
  }
}`),
        h2("codex", "Codex"),
        p("Codex чытае ~/.codex/config.toml. Дадайце табліцу сервера і перадайце токен праз зменную асяроддзя DECKVA_MCP_TOKEN — у файл трапляе толькі імя зменнай."),
        pre(`[mcp_servers.deckva]
url = "https://deckva.by/api/mcp"
bearer_token_env_var = "DECKVA_MCP_TOKEN"`),
        h2("v0", "v0"),
        p("У чаце v0 адкрыйце меню + → MCPs → свой сервер. URL: https://deckva.by/api/mcp. Тып аўтарызацыі: Bearer Token, значэнне — токен Deckva без слова Bearer, калі поле само дадае схему. Калі v0 просіць поўны загаловак, пакажыце Authorization: Bearer YOUR_DECKVA_TOKEN."),
        h2("chatgpt", "ChatGPT"),
        p("Свой MCP у ChatGPT дадаецца як плагін: URL сервера і спосаб уваходу. Зараз інтэрфейс ChatGPT умее OAuth або ўваход без аўтарызацыі і не адпраўляе сталы загаловак Authorization. Сервер Deckva без Bearer-токена адказвае 401, таму гэты шлях для ChatGPT пакуль закрыты."),
        p("Каб выклікаць Deckva з мадэляў OpenAI, выкарыстоўвайце Responses API: у апісанні MCP-інструмента перадайце server_url і headers.Authorization. Або падключыце той жа сервер у Cursor, Claude, Codex ці v0."),
        pre(`{
  "type": "mcp",
  "server_label": "deckva",
  "server_url": "https://deckva.by/api/mcp",
  "headers": {
    "Authorization": "Bearer YOUR_DECKVA_TOKEN"
  }
}`),
        h2("other", "Іншыя нейрасеткі і кліенты"),
        p("Падыдзе любы кліент, які ходзіць на Streamable HTTP MCP і ўмее слаць загаловак. Мінімальны запыт:"),
        pre(`POST https://deckva.by/api/mcp
Authorization: Bearer YOUR_DECKVA_TOKEN
Content-Type: application/json
Accept: application/json, text/event-stream

{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"my-client","version":"1.0"}}}`),
        ul([
          "Claude Code: claude mcp add --transport http deckva https://deckva.by/api/mcp --header \"Authorization: Bearer YOUR_DECKVA_TOKEN\"",
          "Калі кліент разумее толькі лакальны stdio, пастаўце мост mcp-remote і той жа загаловак.",
          "Кліент без поля загалоўка і без OAuth да Deckva не падключыцца.",
        ]),
        h2("client", "Deckva як кліент"),
        p("У студыі → MCP можна дадаць свой HTTPS MCP-сервер. Deckva чытае tools, resources і prompts. Пры генерацыі каруселі выклікаюцца бяспечныя read-only інструменты, кароткі кантэкст трапляе ў зборку."),
        h2("errors", "Калі не падключаецца"),
        ul([
          "401 — няма загалоўка, токен адкліканы або кліент адправіў пустое значэнне замест токена.",
          "Пасля праўкі канфіга цалкам перазапусціце кліент.",
          "Праверце сувязь curl-запытам initialize з тым жа Bearer-токенам.",
        ]),
      ],
    },
  ),
];

const PAGE_BY_SLUG = new Map(DOC_PAGES.map((page) => [page.slug, page]));

export function isDocSlug(value: string): value is DocSlug {
  return (DOC_SLUGS as readonly string[]).includes(value);
}

export function getDocPage(slug: string): DocPage | undefined {
  return PAGE_BY_SLUG.get(slug as DocSlug);
}

export function docHref(slug: DocSlug): string {
  return slug === "overview" ? "/help" : `/help/${slug}`;
}

export function getDocCopy(page: DocPage, locale: AppLocale): DocLocaleCopy {
  return page.copy[locale] ?? page.copy.ru;
}

export function searchDocs(locale: AppLocale, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return DOC_PAGES.flatMap((page) => {
    const copy = getDocCopy(page, locale);
    const hay = [
      copy.title,
      copy.description,
      ...copy.blocks.flatMap((block) => {
        if (block.type === "p" || block.type === "note") return [block.text];
        if (block.type === "h2") return [block.text];
        if (block.type === "ul") return block.items;
        if (block.type === "pre") return [block.text];
        return [...block.headers, ...block.rows.flat()];
      }),
    ]
      .join(" ")
      .toLowerCase();
    if (!hay.includes(needle)) return [];
    return [
      {
        slug: page.slug,
        href: docHref(page.slug),
        title: copy.title,
        description: copy.description,
      },
    ];
  });
}
