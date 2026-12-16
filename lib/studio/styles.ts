/** Studio carousel visual styles + theme suggestions for the home prompt. */

export const CAROUSEL_STYLES = [
  "Minimal",
  "Bold",
  "Soft",
  "Neon",
  "Noir",
  "Pastel",
  "Brutal",
  "Glass",
  "Grain",
  "Editorial",
  "Swiss",
  "Poster",
  "Magazine",
  "Stencil",
  "Outline",
  "Gradient",
  "Mono",
  "Duotone",
  "Vivid",
  "Muted",
  "Ivory",
  "Ink",
  "Coral",
  "Mint",
  "Sky",
  "Sand",
  "Slate",
  "Rose",
  "Lemon",
  "Plum",
  "Linen",
  "Paper",
  "Film",
  "Polaroid",
  "Retro",
  "Vintage",
  "Y2K",
  "Cyber",
  "Techno",
  "Organic",
  "Handmade",
  "Sketch",
  "Marker",
  "Collage",
  "Cutout",
  "Sticker",
  "Badge",
  "Stamp",
  "Pixel",
  "Vector",
  "Flat",
  "Depth",
  "Shadow",
  "Glow",
  "Blur",
  "Sharp",
  "Wide",
  "Tight",
  "Airy",
  "Dense",
  "Quiet",
  "Loud",
  "Warm",
  "Cool",
  "Fresh",
  "Moody",
  "Clean",
  "Raw",
  "Luxury",
  "Street",
  "Studio",
  "Stage",
  "Gallery",
  "Board",
  "Card",
  "Tile",
  "Strip",
  "Stack",
  "Frame",
  "Grid",
  "Ribbon",
  "Wave",
  "Arc",
  "Dot",
  "Line",
  "Block",
  "Slab",
  "Thin",
  "Heavy",
  "Tall",
  "Compact",
  "Focus",
  "Hero",
  "Hook",
  "Story",
  "Proof",
  "Offer",
  "FAQ",
  "Quiz",
  "Viral",
] as const;

export type CarouselStyleName = (typeof CAROUSEL_STYLES)[number];

export type StyleLocale = "en" | "ru" | "be";

export type LocalizedText = Record<StyleLocale, string>;

export const STYLE_THEME_CATEGORY_IDS = [
  "education",
  "sales",
  "brand",
  "engage",
  "viral",
] as const;

export type StyleThemeCategoryId = (typeof STYLE_THEME_CATEGORY_IDS)[number];

export type StyleTheme = {
  id: string;
  text: LocalizedText;
  style: CarouselStyleName;
};

export type StyleThemeCategory = {
  id: StyleThemeCategoryId;
  label: LocalizedText;
  themes: StyleTheme[];
};

/** Prompt ideas tuned for Threads carousels in 2026 — concrete, swipe-friendly briefs. */
export const STYLE_THEME_CATEGORIES: StyleThemeCategory[] = [
  {
    id: "education",
    label: {
      en: "Education",
      ru: "Образование",
      be: "Адукацыя",
    },
    themes: [
      {
        id: "education_01",
        text: {
          en: "Break a skill into a 6-slide playbook: what to do first, what to skip, and one checklist people can screenshot.",
          ru: "Разложи навык на 6 слайдов: с чего начать, что пропустить и чек-лист, который удобно сохранить скрином.",
          be: "Раскладзі навык на 6 слайдаў: з чаго пачаць, што прапусціць і чэк-ліст, які зручна захаваць скрынам.",
        },
        style: "Minimal",
      },
      {
        id: "education_02",
        text: {
          en: "Myth vs reality for creators in 2026 — three viral beliefs, the real trade-offs, and a safer default workflow.",
          ru: "Миф vs реальность для креаторов в 2026: три вирусных убеждения, реальные компромиссы и более безопасный дефолтный процесс.",
          be: "Міф vs рэальнасць для крэатараў у 2026: тры вірусныя перакананні, рэальныя кампрамісы і больш бяспечны дэфолтны працэс.",
        },
        style: "Bold",
      },
      {
        id: "education_03",
        text: {
          en: "Explain an AI tool like a friend: when it helps, when it fails, and a 3-step prompt recipe for Threads posts.",
          ru: "Объясни AI-инструмент как другу: когда помогает, когда ломается и 3-шаговый рецепт промпта под посты в Threads.",
          be: "Растлумач AI-інструмент як сябру: калі дапамагае, калі ламаецца і 3-крокавы рэцэпт промпта пад пасты ў Threads.",
        },
        style: "Soft",
      },
      {
        id: "education_04",
        text: {
          en: "A swipe FAQ for beginners: pricing fears, time blocks, and “do I need a brand kit?” answered in plain language.",
          ru: "FAQ свайпами для новичков: страх цены, тайм-блоки и «нужен ли бренд-кит?» — простым языком.",
          be: "FAQ свайпамі для пачаткоўцаў: страх цаны, тайм-блокі і «ці патрэбен бренд-кіт?» — простай мовай.",
        },
        style: "Editorial",
      },
      {
        id: "education_05",
        text: {
          en: "Compare two growth tactics side by side — reach, effort, risk — then pick one for the next 14 days.",
          ru: "Сравни две тактики роста рядом: охват, усилия, риск — и выбери одну на ближайшие 14 дней.",
          be: "Параўнай дзве тактыкі росту побач: ахоп, намаганні, рызыка — і абяры адну на бліжэйшыя 14 дзён.",
        },
        style: "Swiss",
      },
      {
        id: "education_06",
        text: {
          en: "Mini-course energy: five mistakes that kill carousel saves, each with a before/after rewrite tip.",
          ru: "Энергия мини-курса: пять ошибок, которые убивают сохранения карусели, у каждой — совет «до/после».",
          be: "Энергія міні-курса: пяць памылак, якія забіваюць захаванні каруселі, у кожнай — парада «да/пасля».",
        },
        style: "Pastel",
      },
      {
        id: "education_07",
        text: {
          en: "Trend briefing: what Threads algorithms reward in 2026, what died, and three formats still worth posting weekly.",
          ru: "Брифинг по трендам: что алгоритмы Threads ценят в 2026, что умерло и три формата, которые ещё стоит постить еженедельно.",
          be: "Брыфінг па трэндах: што алгарытмы Threads цэняць у 2026, што памерла і тры фарматы, якія яшчэ варта посціць штотыдзень.",
        },
        style: "Brutal",
      },
      {
        id: "education_08",
        text: {
          en: "Cheat sheet carousel: hooks, slide order, CTA lines — a printable mental model for shipping faster.",
          ru: "Карусель-шпаргалка: хуки, порядок слайдов, CTA — ментальная модель, чтобы выпускать быстрее.",
          be: "Карусель-шпаргалка: хукі, парадак слайдаў, CTA — ментальная мадэль, каб выпускаць хутчэй.",
        },
        style: "Grain",
      },
    ],
  },
  {
    id: "sales",
    label: {
      en: "Sales",
      ru: "Продажи",
      be: "Продажы",
    },
    themes: [
      {
        id: "sales_01",
        text: {
          en: "Case study carousel: problem → offer → result in numbers, ending with a soft “DM keyword” CTA.",
          ru: "Карусель-кейс: проблема → оффер → результат в цифрах, в конце мягкий CTA «напиши ключевое слово в директ».",
          be: "Карусель-кейс: праблема → офер → вынік у лічбах, у канцы мяккі CTA «напішы ключавое слова ў дырэкт».",
        },
        style: "Ivory",
      },
      {
        id: "sales_02",
        text: {
          en: "Before/after transformation for a service: three proof slides, one objection slide, one booking slide.",
          ru: "До/после для услуги: три слайда доказательств, один — возражение, один — запись.",
          be: "Да/пасля для паслугі: тры слайды доказаў, адзін — пярэчанне, адзін — запіс.",
        },
        style: "Ink",
      },
      {
        id: "sales_03",
        text: {
          en: "Who it’s for / who it’s not — filter tire-kickers while sounding generous, not gatekeepy.",
          ru: "Кому подходит / кому нет — отсекай «просто посмотреть», но без высокомерия.",
          be: "Каму падыходзіць / каму не — адсякай «проста паглядзець», але без пыхі.",
        },
        style: "Coral",
      },
      {
        id: "sales_04",
        text: {
          en: "Price breakdown carousel: what’s inside the fee, what’s optional, and why rushing costs more later.",
          ru: "Карусель про цену: что внутри стоимости, что опционально и почему спешка потом дороже.",
          be: "Карусель пра цану: што ўнутры кошту, што апцыянальна і чаму спяшка потым даражэй.",
        },
        style: "Mint",
      },
      {
        id: "sales_05",
        text: {
          en: "Objection killer for 2026 buyers: “I’ll DIY with AI” — empathize, then show where humans still win.",
          ru: "Разбор возражения 2026: «сделаю сам через AI» — сначала эмпатия, потом где человек всё ещё выигрывает.",
          be: "Разбор пярэчання 2026: «зраблю сам праз AI» — спачатку эмпатыя, потым дзе чалавек усё яшчэ выйграе.",
        },
        style: "Sky",
      },
      {
        id: "sales_06",
        text: {
          en: "Launch carousel: teaser, waitlist perk, timeline, and a clear next step without spam energy.",
          ru: "Карусель запуска: тизер, бонус за waitlist, таймлайн и понятный следующий шаг без спама.",
          be: "Карусель запуску: цізер, бонус за waitlist, таймлайн і зразумелы наступны крок без спаму.",
        },
        style: "Glass",
      },
      {
        id: "sales_07",
        text: {
          en: "Bundle comparison: starter vs pro in a clean table vibe — features, time saved, best fit.",
          ru: "Сравнение пакетов starter vs pro в духе чистой таблицы: фичи, экономия времени, кому какой.",
          be: "Параўнанне пакетаў starter vs pro у духу чыстай табліцы: фічы, эканомія часу, каму які.",
        },
        style: "Slate",
      },
      {
        id: "sales_08",
        text: {
          en: "Social proof stack: quote, screenshot vibe, metric, and a short “how we worked together” story.",
          ru: "Стек соцдоказательств: цитата, вайб скрина, метрика и короткий рассказ «как мы работали».",
          be: "Стэк сацдоказаў: цытата, вайб скрына, метрыка і кароткі аповед «як мы працавалі».",
        },
        style: "Rose",
      },
    ],
  },
  {
    id: "brand",
    label: {
      en: "Brand",
      ru: "Бренд",
      be: "Брэнд",
    },
    themes: [
      {
        id: "brand_01",
        text: {
          en: "Personal essay carousel: a failure that changed your offer — honest beat, lesson, what you do differently now.",
          ru: "Карусель-эссе: провал, который изменил оффер — честный момент, вывод и что делаешь иначе сейчас.",
          be: "Карусель-эсе: праваль, які змяніў офер — шчыры момант, выснова і што робіш інакш зараз.",
        },
        style: "Handmade",
      },
      {
        id: "brand_02",
        text: {
          en: "Unpopular take for your niche in 2026 — say it clearly, show receipts, invite disagreement in replies.",
          ru: "Непопулярное мнение для ниши в 2026 — скажи прямо, покажи доказательства, позови поспорить в комментарии.",
          be: "Непапулярнае меркаванне для нішы ў 2026 — скажы прама, пакажы доказы, пакліч паспрачацца ў каментарыі.",
        },
        style: "Marker",
      },
      {
        id: "brand_03",
        text: {
          en: "A day-in-the-life for founders: real hours, not aesthetic lies — tools, deep work, and recovery.",
          ru: "День из жизни фаундера: реальные часы, не эстетика ради ленты — инструменты, глубокая работа и восстановление.",
          be: "Дзень з жыцця фаўндэра: рэальныя гадзіны, не эстэтыка дзеля стужкі — інструменты, глыбокая праца і аднаўленне.",
        },
        style: "Collage",
      },
      {
        id: "brand_04",
        text: {
          en: "Values carousel: three non-negotiables you hire, ship, and fire by — with one story each.",
          ru: "Карусель ценностей: три принципа, по которым нанимаешь, шипишь и расстаёшься — по одной истории на каждый.",
          be: "Карусель каштоўнасцей: тры прынцыпы, па якіх наймаеш, шыпіш і развітваешся — па адной гісторыі на кожны.",
        },
        style: "Cutout",
      },
      {
        id: "brand_05",
        text: {
          en: "Behind the scenes of making a Threads carousel: drafts, rejects, and the slide that finally clicked.",
          ru: "Закулисье сборки карусели для Threads: черновики, отказы и слайд, который наконец «щёлкнул».",
          be: "Закуліссе зборкі каруселі для Threads: чарнавікі, адмовы і слайд, які нарэшце «пстрыкнуў».",
        },
        style: "Film",
      },
      {
        id: "brand_06",
        text: {
          en: "Letter to your past self starting out on Threads — what to ignore, what to practice, what compounds.",
          ru: "Письмо себе в прошлое на старте в Threads — что игнорировать, что тренировать, что накапливается.",
          be: "Ліст сабе ў мінулае на старце ў Threads — што ігнараваць, што трэніраваць, што накопліваецца.",
        },
        style: "Paper",
      },
      {
        id: "brand_07",
        text: {
          en: "Habits that keep you posting without burnout: cadence, batching, and a weekly “kill list” of ideas.",
          ru: "Привычки постить без выгорания: ритм, батчинг и еженедельный «kill list» идей.",
          be: "Звычкі посціць без выгарання: рытм, батчынг і штотыднёвы «kill list» ідэй.",
        },
        style: "Soft",
      },
      {
        id: "brand_08",
        text: {
          en: "Point A → point B over two years: screenshots of growth, messy middle, and the decision that mattered.",
          ru: "Точка А → точка Б за два года: скрины роста, грязная середина и решение, которое всё изменило.",
          be: "Кропка А → кропка Б за два гады: скрыны росту, брудная сярэдзіна і рашэнне, якое ўсё змяніла.",
        },
        style: "Story",
      },
    ],
  },
  {
    id: "engage",
    label: {
      en: "Engage",
      ru: "Вовлечение",
      be: "Уцягванне",
    },
    themes: [
      {
        id: "engage_01",
        text: {
          en: "This-or-that carousel for creators: stack choices that spark replies, then reveal your pick on the last slide.",
          ru: "Карусель this-or-that для креаторов: выборы, которые провоцируют ответы, в конце — твой выбор.",
          be: "Карусель this-or-that для крэатараў: выбары, якія правакуюць адказы, у канцы — твой выбар.",
        },
        style: "Warm",
      },
      {
        id: "engage_02",
        text: {
          en: "Quiz with answers on the last slide — niche-specific, slightly spicy, easy to screenshot and share.",
          ru: "Квиз с ответами на последнем слайде — по нише, чуть остро, удобно скринить и шарить.",
          be: "Квіз з адказамі на апошнім слайдзе — па нішы, крыху востра, зручна скрыніць і шэрыць.",
        },
        style: "Quiz",
      },
      {
        id: "engage_03",
        text: {
          en: "“Rate this setup 1–10” — show a workflow, invite hot takes, promise a follow-up carousel from replies.",
          ru: "«Оцени сетап от 1 до 10» — покажи процесс, позови горячие мнения, пообещай разбор ответов следующей каруселью.",
          be: "«Ацані сетап ад 1 да 10» — пакажы працэс, пакліч гарачыя меркаванні, абяцай разбор адказаў наступнай каруссллю.",
        },
        style: "Clean",
      },
      {
        id: "engage_04",
        text: {
          en: "Finish-the-sentence slides that feel personal to freelancers and indie founders — leave blanks for comments.",
          ru: "Слайды «продолжи фразу» для фрилансеров и инди-фаундеров — оставляй пропуски под комментарии.",
          be: "Слайды «працягні фразу» для фрылансераў і індзі-фаўндэраў — пакідай прабелы пад каментарыі.",
        },
        style: "Studio",
      },
      {
        id: "engage_05",
        text: {
          en: "Bingo board of audience pains — “tag yourself” energy without cringe, plus a tip under each square.",
          ru: "Бинго болей аудитории — вайб «отметь себя» без кринжа, под каждым квадратом короткий совет.",
          be: "Бінго боляў аўдыторыі — вайб «адзнач сябе» без крынджу, пад кожным квадратам кароткая парада.",
        },
        style: "Fresh",
      },
      {
        id: "engage_06",
        text: {
          en: "Hot take poll: three options for “what should brands do on Threads in 2026?” — ask people to vote in replies.",
          ru: "Опрос с острым тезисом: три варианта «что брендам делать в Threads в 2026?» — голос в комментариях.",
          be: "Апытанне з вострым тэзісам: тры варыянты «што брэндам рабіць у Threads у 2026?» — голас у каментарыях.",
        },
        style: "Loud",
      },
      {
        id: "engage_07",
        text: {
          en: "“Is this you?” scenes from creator life — relatable panels that make people reply with their version.",
          ru: "Сцены «это про тебя?» из жизни креатора — узнаваемые кадры, на которые хочется ответить своей версией.",
          be: "Сцэны «гэта пра цябе?» з жыцця крэатара — пазнавальныя кадры, на якія хочацца адказаць сваёй версіяй.",
        },
        style: "Grid",
      },
      {
        id: "engage_08",
        text: {
          en: "Mini-quest: each slide a choice (A/B) that leads to a different tip — playful, still useful.",
          ru: "Мини-квест: на каждом слайде выбор A/B с разным советом — игриво, но полезно.",
          be: "Міні-квест: на кожным слайдзе выбар A/B з рознай парадай — гулліва, але карысна.",
        },
        style: "Gallery",
      },
    ],
  },
  {
    id: "viral",
    label: {
      en: "Viral",
      ru: "Развлечение",
      be: "Забава",
    },
    themes: [
      {
        id: "viral_01",
        text: {
          en: "Expectation vs reality of posting daily in 2026 — funny, then one earnest tip that actually helps.",
          ru: "Ожидание vs реальность ежедневного постинга в 2026 — смешно, а в конце один серьёзный рабочий совет.",
          be: "Чаканне vs рэальнасць штодзённага постынгу ў 2026 — смешна, а ў канцы адна сур’ёзная працоўная парада.",
        },
        style: "Arc",
      },
      {
        id: "viral_02",
        text: {
          en: "Types of people in your niche DM — caricatures that feel kind, ending with which type you are.",
          ru: "Типы людей в директах ниши — добрые шаржи, в конце «какой ты тип».",
          be: "Тыпы людзей у дырэктах нішы — добрыя шаржы, у канцы «які ты тып».",
        },
        style: "Dot",
      },
      {
        id: "viral_03",
        text: {
          en: "Bad advice carousel on purpose — reverse tips that roast cliché growth hacks, then the real move.",
          ru: "Карусель вредных советов специально: тролль клише про рост, потом нормальный ход.",
          be: "Карусель шкодных парад наўмысна: троль клішэ пра рост, потым нармальны ход.",
        },
        style: "Slab",
      },
      {
        id: "viral_04",
        text: {
          en: "Then vs now of social design — 2019 grids vs 2026 Threads carousels, with a nostalgic but sharp punchline.",
          ru: "Тогда vs сейчас в соцдизайне: сетки 2019 vs карусели Threads 2026 — ностальгия с острым панчлайном.",
          be: "Тады vs зараз у сацдызайне: сеткі 2019 vs каруселі Threads 2026 — настальгія з вострым панчлайнам.",
        },
        style: "Retro",
      },
      {
        id: "viral_05",
        text: {
          en: "Fake chat screenshots that could only happen in your industry — punchy, shareable, lightly absurd.",
          ru: "Фейковые скрины чатов, возможные только в вашей сфере — остро, шарибельно, слегка абсурдно.",
          be: "Фэйкавыя скрыны чатаў, магчымыя толькі ў вашай сферы — востра, шэрыбельна, крыху абсурдна.",
        },
        style: "Focus",
      },
      {
        id: "viral_06",
        text: {
          en: "Overrated vs underrated creator habits — roast the sacred cows, crown the boring practices that work.",
          ru: "Переоценённое vs недооценённое в привычках креатора — тролль «святыни», возвысь скучные практики, которые работают.",
          be: "Пераацэненае vs недаацэненае ў звычках крэатара — троль «святыні», узнясі нудныя практыкі, якія працуюць.",
        },
        style: "Proof",
      },
      {
        id: "viral_07",
        text: {
          en: "Meme-adjacent carousel: niche jokes first, then a surprisingly useful framework on the last two slides.",
          ru: "Карусель рядом с мемом: сначала шутки по нише, на двух последних слайдах — неожиданно полезная рамка.",
          be: "Карусель побач з мемам: спачатку жарты па нішы, на двух апошніх слайдах — нечакана карысная рамка.",
        },
        style: "Viral",
      },
      {
        id: "viral_08",
        text: {
          en: "Reaction deck to a loud industry take — agree / disagree / nuance, then your sharper counter-argument.",
          ru: "Реакция на громкий тезис индустрии: согласен / нет / нюанс — и твой более острый контраргумент.",
          be: "Рэакцыя на гучны тэзіс індустрыі: згодны / не / нюанс — і твой больш востры контраргумент.",
        },
        style: "Neon",
      },
    ],
  },
];

export function localizeStyleText(
  text: LocalizedText,
  locale: string,
): string {
  if (locale === "en" || locale === "be") return text[locale];
  return text.ru;
}

export function getStyleThemeCategory(
  id: StyleThemeCategoryId,
): StyleThemeCategory {
  const found = STYLE_THEME_CATEGORIES.find((item) => item.id === id);
  if (!found) return STYLE_THEME_CATEGORIES[0]!;
  return found;
}

export function allStyleThemes(): StyleTheme[] {
  return STYLE_THEME_CATEGORIES.flatMap((category) => category.themes);
}

export function categoryIdForTheme(themeId: string): StyleThemeCategoryId {
  for (const category of STYLE_THEME_CATEGORIES) {
    if (category.themes.some((theme) => theme.id === themeId)) {
      return category.id;
    }
  }
  return "education";
}

/** Shuffle and take 6 or 7 items (clamped to list length). */
export function pickRandomStyles<T>(items: readonly T[], min = 6, max = 7): T[] {
  if (items.length === 0) return [];
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = a;
  }
  const lo = Math.min(min, copy.length);
  const hi = Math.min(max, copy.length);
  const count = lo + Math.floor(Math.random() * (hi - lo + 1));
  return copy.slice(0, count);
}
