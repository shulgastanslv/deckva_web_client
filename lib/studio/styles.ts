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
  "Viral"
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
          en: "Step-by-step tutorials and instructions.",
          ru: "Пошаговые туториалы и инструкции.",
          be: "Пакрокавыя туторыялы і інструкцыі.",
        },
        style: "Minimal",
      },
      {
        id: "education_02",
        text: {
          en: "Self-check or project checklists.",
          ru: "Чек-листы для проверки себя или проекта.",
          be: "Чэк-лісты для праверкі сябе ці праекта.",
        },
        style: "Bold",
      },
      {
        id: "education_03",
        text: {
          en: "Complex terms explained in plain language.",
          ru: "Разборы сложных терминов простым языком.",
          be: "Разборы складаных тэрмінаў простай мовай.",
        },
        style: "Soft",
      },
      {
        id: "education_04",
        text: {
          en: "Curated books, films, or podcasts.",
          ru: "Подборки полезных книг, фильмов или подкастов.",
          be: "Падборкі карысных кніг, фільмаў ці падкастаў.",
        },
        style: "Neon",
      },
      {
        id: "education_05",
        text: {
          en: "Reviews of tools, AI models, and apps.",
          ru: "Обзоры сервисов, нейросетей и приложений.",
          be: "Агляды сэрвісаў, нейрасетак і праграм.",
        },
        style: "Noir",
      },
      {
        id: "education_06",
        text: {
          en: "Common beginner mistakes lists.",
          ru: "Списки частых ошибок новичков.",
          be: "Спісы частых памылак пачаткоўцаў.",
        },
        style: "Pastel",
      },
      {
        id: "education_07",
        text: {
          en: "Answers to popular questions (FAQ).",
          ru: "Ответы на популярные вопросы (FAQ).",
          be: "Адказы на папулярныя пытанні (FAQ).",
        },
        style: "Brutal",
      },
      {
        id: "education_08",
        text: {
          en: "Debunking popular myths in the niche.",
          ru: "Развенчание популярных мифов в нише.",
          be: "Развянчанне папулярных міфаў у нішы.",
        },
        style: "Glass",
      },
      {
        id: "education_09",
        text: {
          en: "Cheat sheets and ready-to-use templates.",
          ru: "Шпаргалки и готовые шаблоны для работы.",
          be: "Шпаргалкі і гатовыя шаблоны для працы.",
        },
        style: "Grain",
      },
      {
        id: "education_10",
        text: {
          en: "Glossary of professional slang.",
          ru: "Глоссарий или словарь профессионального сленга.",
          be: "Глосарый або слоўнік прафесійнага сленгу.",
        },
        style: "Editorial",
      },
      {
        id: "education_11",
        text: {
          en: "Infographics and stats visualization.",
          ru: "Инфографика и визуализация статистики.",
          be: "Інфаграфіка і візуалізацыя статыстыкі.",
        },
        style: "Swiss",
      },
      {
        id: "education_12",
        text: {
          en: "Comparing two approaches, tools, or methods.",
          ru: "Сравнение двух подходов, инструментов или методов.",
          be: "Параўнанне двух падыходаў, інструментаў ці метадаў.",
        },
        style: "Poster",
      },
      {
        id: "education_13",
        text: {
          en: "Do this / don’t do that with examples.",
          ru: "«Делай так / не делай так» (сравнение на примерах).",
          be: "«Рабі так / не рабі так» (параўнанне на прыкладах).",
        },
        style: "Magazine",
      },
      {
        id: "education_14",
        text: {
          en: "Life hacks to save time or money.",
          ru: "Лайфхаки для экономии времени или денег.",
          be: "Лайфхакі для эканоміі часу ці грошай.",
        },
        style: "Stencil",
      },
      {
        id: "education_15",
        text: {
          en: "Short summary of a long article, talk, or book.",
          ru: "Краткий конспект большой статьи, лекции или книги.",
          be: "Кароткі канспект вялікага артыкула, лекцыі ці кнігі.",
        },
        style: "Outline",
      },
      {
        id: "education_16",
        text: {
          en: "Step-by-step plan to hit a specific goal.",
          ru: "Пошаговый план достижения конкретной цели.",
          be: "Пакрокавы план дасягнення канкрэтнай мэты.",
        },
        style: "Gradient",
      },
      {
        id: "education_17",
        text: {
          en: "Industry secrets people rarely share.",
          ru: "Секреты индустрии, о которых редко говорят.",
          be: "Сакрэты індустрыі, пра якія рэдка кажуць.",
        },
        style: "Mono",
      },
      {
        id: "education_18",
        text: {
          en: "Diagnosing problems by symptoms or signs.",
          ru: "Диагностика проблем по симптомам или признакам.",
          be: "Дыягностыка праблем па сімптомах ці прыкметах.",
        },
        style: "Duotone",
      },
      {
        id: "education_19",
        text: {
          en: "Trend breakdown and forecasts for the year.",
          ru: "Разбор трендов и прогнозов на ближайший год.",
          be: "Разбор трэндаў і прагнозаў на бліжэйшы год.",
        },
        style: "Vivid",
      },
      {
        id: "education_20",
        text: {
          en: "Mini-lessons to grow one concrete skill.",
          ru: "Мини-уроки по развитию конкретного навыка.",
          be: "Міні-урокі па развіцці канкрэтнага навыку.",
        },
        style: "Muted",
      }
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
          en: "Client cases as problem — solution — result.",
          ru: "Кейсы клиентов в формате «проблема — решение — результат».",
          be: "Кейсы кліентаў у фармаце «праблема — рашэнне — вынік».",
        },
        style: "Ivory",
      },
      {
        id: "sales_02",
        text: {
          en: "Before-and-after transformation visuals.",
          ru: "Визуализация трансформации «до и после».",
          be: "Візуалізацыя трансфармацыі «да і пасля».",
        },
        style: "Ink",
      },
      {
        id: "sales_03",
        text: {
          en: "Deep product or service walkthrough.",
          ru: "Подробный обзор продукта или услуги изнутри.",
          be: "Падрабязны агляд прадукту ці паслугі знутры.",
        },
        style: "Coral",
      },
      {
        id: "sales_04",
        text: {
          en: "Screenshots of reviews and happy chats.",
          ru: "Скриншоты отзывов и переписок с довольными клиентами.",
          be: "Скрыншоты водгукаў і перапісак з задаволенымі кліентамі.",
        },
        style: "Mint",
      },
      {
        id: "sales_05",
        text: {
          en: "Handling the main buyer objection.",
          ru: "Отработка главного возражения покупателей.",
          be: "Апрацоўка галоўнага пярэчання пакупнікоў.",
        },
        style: "Sky",
      },
      {
        id: "sales_06",
        text: {
          en: "Your product vs common alternatives.",
          ru: "Сравнение вашего продукта с обычными аналогами.",
          be: "Параўнанне вашага прадукту са звычайнымі аналагамі.",
        },
        style: "Sand",
      },
      {
        id: "sales_07",
        text: {
          en: "Who the product is for — and who it isn’t.",
          ru: "Кому точно подойдет продукт, а кому нет.",
          be: "Каму дакладна падыдзе прадукт, а каму не.",
        },
        style: "Slate",
      },
      {
        id: "sales_08",
        text: {
          en: "ROI or value-from-purchase breakdown.",
          ru: "Расчет окупаемости или выгоды от покупки.",
          be: "Разлік акупаемасці ці выгады ад пакупкі.",
        },
        style: "Rose",
      },
      {
        id: "sales_09",
        text: {
          en: "Client path from request to result.",
          ru: "Пошаговый путь клиента от заявки до результата.",
          be: "Пакрокавы шлях кліента ад заяўкі да выніку.",
        },
        style: "Lemon",
      },
      {
        id: "sales_10",
        text: {
          en: "Answers about delivery, payment, or warranty.",
          ru: "Ответы на вопросы о доставке, оплате или гарантиях.",
          be: "Адказы на пытанні пра дастаўку, аплату ці гарантыі.",
        },
        style: "Plum",
      },
      {
        id: "sales_11",
        text: {
          en: "New collection, plan, or launch presentation.",
          ru: "Презентация новой коллекции, тарифа или запуска.",
          be: "Прэзентацыя новай калекцыі, тарифу ці запуску.",
        },
        style: "Linen",
      },
      {
        id: "sales_12",
        text: {
          en: "Picks for a specific budget or task.",
          ru: "Подборка товаров под конкретный бюджет или задачу.",
          be: "Падборка тавараў пад канкрэтны бюджэт ці задачу.",
        },
        style: "Paper",
      },
      {
        id: "sales_13",
        text: {
          en: "Private sale or special offer announcement.",
          ru: "Анонс закрытой распродажи или спецпредложения.",
          be: "Анонс закрытай распродажы ці спецпрапановы.",
        },
        style: "Film",
      },
      {
        id: "sales_14",
        text: {
          en: "Origin story of the product from scratch.",
          ru: "История создания продукта с нуля.",
          be: "Гісторыя стварэння прадукту з нуля.",
        },
        style: "Polaroid",
      },
      {
        id: "sales_15",
        text: {
          en: "What makes up the price of a service or product.",
          ru: "Из чего складывается цена на услугу или товар.",
          be: "З чаго складаецца цана на паслугу ці тавар.",
        },
        style: "Retro",
      },
      {
        id: "sales_16",
        text: {
          en: "Hidden features or unexpected ways to use it.",
          ru: "Скрытые функции или неочевидные способы применения товара.",
          be: "Схаваныя функцыі ці невідавочныя спосабы прымянення.",
        },
        style: "Vintage",
      },
      {
        id: "sales_17",
        text: {
          en: "Safety and quality guarantees.",
          ru: "Гарантии безопасности и качества.",
          be: "Гарантыі бяспекі і якасці.",
        },
        style: "Y2K",
      },
      {
        id: "sales_18",
        text: {
          en: "Plan or bundle comparison in a clear table.",
          ru: "Сравнение тарифов или комплектаций в удобной таблице.",
          be: "Параўнанне тарифаў ці камплектацый у зручнай табліцы.",
        },
        style: "Cyber",
      },
      {
        id: "sales_19",
        text: {
          en: "Monthly or yearly results in numbers.",
          ru: "Итоги работы за месяц или год в цифрах.",
          be: "Вынікі працы за месяц ці год у лічбах.",
        },
        style: "Techno",
      },
      {
        id: "sales_20",
        text: {
          en: "Invite to a free audit, webinar, or consult.",
          ru: "Приглашение на бесплатный разбор, вебинар или консультацию.",
          be: "Запрашэнне на бясплатны разбор, вебінар ці кансультацыю.",
        },
        style: "Organic",
      }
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
          en: "A personal failure story and the lessons.",
          ru: "История личного провала и выводы из него.",
          be: "Гісторыя асабістага правалу і высновы з яго.",
        },
        style: "Handmade",
      },
      {
        id: "brand_02",
        text: {
          en: "My point A and point B over several years.",
          ru: "Моя точка А и точка Б за несколько лет.",
          be: "Мая кропка А і кропка Б за некалькі гадоў.",
        },
        style: "Sketch",
      },
      {
        id: "brand_03",
        text: {
          en: "An unpopular opinion many will argue with.",
          ru: "Непопулярное мнение, с которым многие спорят.",
          be: "Непапулярнае меркаванне, з якім многія спрачаюцца.",
        },
        style: "Marker",
      },
      {
        id: "brand_04",
        text: {
          en: "My usual workday hour by hour.",
          ru: "Мой обычный рабочий день по часам.",
          be: "Мой звычайны працоўны дзень па гадзінах.",
        },
        style: "Collage",
      },
      {
        id: "brand_05",
        text: {
          en: "Principles and values I don’t bend.",
          ru: "Принципы и ценности, которым я не изменяю.",
          be: "Прынцыпы і каштоўнасці, якім я не здраджваю.",
        },
        style: "Cutout",
      },
      {
        id: "brand_06",
        text: {
          en: "My biggest recent insights.",
          ru: "Мои главные инсайты за последнее время.",
          be: "Мае галоўныя інсайты за апошні час.",
        },
        style: "Sticker",
      },
      {
        id: "brand_07",
        text: {
          en: "Behind the scenes of work, shoots, or production.",
          ru: "Закулисье работы, съемок или производства.",
          be: "Закуліссе працы, здымак ці вытворчасці.",
        },
        style: "Badge",
      },
      {
        id: "brand_08",
        text: {
          en: "Meet the team or partners.",
          ru: "Знакомство с командой или партнерами.",
          be: "Знаёмства з камандай ці партнёрамі.",
        },
        style: "Stamp",
      },
      {
        id: "brand_09",
        text: {
          en: "Stories that changed how I see the world.",
          ru: "Истории, которые изменили мое мировоззрение.",
          be: "Гісторыі, якія змянілі маё светаўспрыманне.",
        },
        style: "Pixel",
      },
      {
        id: "brand_10",
        text: {
          en: "What inspires and fuels me in hard stretches.",
          ru: "Что вдохновляет и дает энергию в сложные периоды.",
          be: "Што натхняе і дае энергію ў складаныя перыяды.",
        },
        style: "Vector",
      },
      {
        id: "brand_11",
        text: {
          en: "My personal habits and morning rituals.",
          ru: "Мои личные привычки и утренние ритуалы.",
          be: "Мае асабістыя звычкі і ранішнія рытуалы.",
        },
        style: "Flat",
      },
      {
        id: "brand_12",
        text: {
          en: "Top things I gave up on purpose.",
          ru: "Топ вещей, от которых я отказался.",
          be: "Топ рэчаў, ад якіх я адмовіўся.",
        },
        style: "Depth",
      },
      {
        id: "brand_13",
        text: {
          en: "How I handle stress and burnout.",
          ru: "Как я справляюсь со стрессом и выгоранием.",
          be: "Як я спраўляюся са стрэсам і выгараннем.",
        },
        style: "Shadow",
      },
      {
        id: "brand_14",
        text: {
          en: "Facts about me few people know.",
          ru: "Факты обо мне, которые мало кто знает.",
          be: "Факты пра мяне, якія мала хто ведае.",
        },
        style: "Glow",
      },
      {
        id: "brand_15",
        text: {
          en: "A letter to my past self.",
          ru: "Письмо самому себе в прошлое.",
          be: "Ліст самому сабе ў мінулае.",
        },
        style: "Blur",
      },
      {
        id: "brand_16",
        text: {
          en: "Tour of my wardrobe, desk, or bag.",
          ru: "Разбор личного гардероба, рабочего места или сумки.",
          be: "Разбор асабістага гардэроба, працоўнага месца ці сумкі.",
        },
        style: "Sharp",
      },
      {
        id: "brand_17",
        text: {
          en: "My goals and plans for the next season.",
          ru: "Мои цели и планы на ближайший сезон.",
          be: "Мае мэты і планы на бліжэйшы сезон.",
        },
        style: "Wide",
      },
      {
        id: "brand_18",
        text: {
          en: "Thanks to people or moments that helped me grow.",
          ru: "Благодарность людям или событиям, которые помогли вырасти.",
          be: "Падзяка людзям ці падзеям, якія дапамаглі вырасці.",
        },
        style: "Tight",
      },
      {
        id: "brand_19",
        text: {
          en: "Early-career mistakes or youthful missteps.",
          ru: "Ошибки молодости или старта карьеры.",
          be: "Памылкі маладосці ці старту кар’еры.",
        },
        style: "Airy",
      },
      {
        id: "brand_20",
        text: {
          en: "Travel notes from new places.",
          ru: "Путешествия и заметки из новых мест.",
          be: "Падарожжы і нататкі з новых месцаў.",
        },
        style: "Dense",
      }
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
          en: "Quizzes with answers on the last slide.",
          ru: "Тесты и викторины с ответами на последнем слайде.",
          be: "Тэсты і віктарыны з адказамі на апошнім слайдзе.",
        },
        style: "Quiet",
      },
      {
        id: "engage_02",
        text: {
          en: "Spot the difference or find the odd one out.",
          ru: "Игра «Найди отличия» или «Найди лишний предмет».",
          be: "Гульня «Знайдзі адрозненні» ці «Знайдзі лішні прадмет».",
        },
        style: "Loud",
      },
      {
        id: "engage_03",
        text: {
          en: "Vote for the best design, look, or idea.",
          ru: "Голосование за лучший вариант дизайна, образа или идеи.",
          be: "Галасаванне за лепшы варыянт дызайну, вобразу ці ідэі.",
        },
        style: "Warm",
      },
      {
        id: "engage_04",
        text: {
          en: "Pick-a-number prediction or tip of the day.",
          ru: "Предсказание или совет дня по выбранному числу.",
          be: "Прадказанне ці парада дня па абранай лічбе.",
        },
        style: "Cool",
      },
      {
        id: "engage_05",
        text: {
          en: "Bingo for audience pains or quirks.",
          ru: "Бинго по боли или особенностям вашей аудитории.",
          be: "Бінго па болях ці асаблівасцях вашай аўдыторыі.",
        },
        style: "Fresh",
      },
      {
        id: "engage_06",
        text: {
          en: "Riddles or logic puzzles on niche topics.",
          ru: "Загадки, ребусы или логические задачи по теме блога.",
          be: "Загадкі, рэбусы ці лагічныя задачы па тэме блога.",
        },
        style: "Moody",
      },
      {
        id: "engage_07",
        text: {
          en: "Poll: what would you do in this situation?",
          ru: "Опрос «А как бы поступили вы в этой ситуации?».",
          be: "Апытанне «А як бы вы паступілі ў гэтай сітуацыі?».",
        },
        style: "Clean",
      },
      {
        id: "engage_08",
        text: {
          en: "Build your ideal kit from the options.",
          ru: "Собери свой идеальный набор из предложенных вариантов.",
          be: "Збяры свой ідэальны набор з прапанаваных варыянтаў.",
        },
        style: "Raw",
      },
      {
        id: "engage_09",
        text: {
          en: "Guess the fact about me or the niche (T/F).",
          ru: "Угадай факт обо мне или о нише (правда или ложь).",
          be: "Угадай факт пра мяне ці пра нішу (праўда ці хлусня).",
        },
        style: "Luxury",
      },
      {
        id: "engage_10",
        text: {
          en: "Associative cards with a short decode.",
          ru: "Психологические ассоциативные карты с расшифровкой.",
          be: "Псіхалагічныя асацыятыўныя карты з расшыфроўкай.",
        },
        style: "Street",
      },
      {
        id: "engage_11",
        text: {
          en: "Finish the sentence in the comments.",
          ru: "Продолжи фразу в комментариях.",
          be: "Працягні фразу ў каментарыях.",
        },
        style: "Studio",
      },
      {
        id: "engage_12",
        text: {
          en: "Rate the result from 1 to 10.",
          ru: "Оцени результат по шкале от 1 до 10.",
          be: "Ацані вынік па шкале ад 1 да 10.",
        },
        style: "Stage",
      },
      {
        id: "engage_13",
        text: {
          en: "Mini-quest with a choice on every slide.",
          ru: "Мини-квест с выбором действий на каждом слайде.",
          be: "Міні-квест з выбарам дзеянняў на кожным слайдзе.",
        },
        style: "Gallery",
      },
      {
        id: "engage_14",
        text: {
          en: "Find the hidden word or Easter egg.",
          ru: "Найди спрятанное слово или пасхалку на картинках.",
          be: "Знайдзі схаванае слова ці пасхалку на малюнках.",
        },
        style: "Board",
      },
      {
        id: "engage_15",
        text: {
          en: "Comment networking / chat roulette.",
          ru: "Чат-рулетка или нетворкинг в комментариях.",
          be: "Чат-рулетка ці нетворкінг у каментарыях.",
        },
        style: "Card",
      },
      {
        id: "engage_16",
        text: {
          en: "Screenshot to reveal the prediction.",
          ru: "Скриншот-предсказание (сделай скрин, чтобы узнать результат).",
          be: "Скрыншот-прадказанне (зрабі скрын, каб даведацца вынік).",
        },
        style: "Tile",
      },
      {
        id: "engage_17",
        text: {
          en: "Subscriber situations broken down on slides.",
          ru: "Разбор ситуаций подписчиков в прямом эфире на слайдах.",
          be: "Разбор сітуацый падпісчыкаў у прамым эфіры на слайдах.",
        },
        style: "Strip",
      },
      {
        id: "engage_18",
        text: {
          en: "Opinion battle on a hot topic.",
          ru: "Битва мнений на актуальную тему.",
          be: "Бітва меркаванняў на актуальную тэму.",
        },
        style: "Stack",
      },
      {
        id: "engage_19",
        text: {
          en: "Crossword or word search on niche keywords.",
          ru: "Кроссворд или филворд по ключевым словам ниши.",
          be: "Кросворд ці філворд па ключавых словах нішы.",
        },
        style: "Frame",
      },
      {
        id: "engage_20",
        text: {
          en: "“Is this you?” — relatable life scenes.",
          ru: "«Узнали себя?» — серия жизненных ситуаций.",
          be: "«Пазналі сябе?» — серыя жыццёвых сітуацый.",
        },
        style: "Grid",
      }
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
          en: "A set of niche memes and jokes.",
          ru: "Подборка тематических мемов и шуток.",
          be: "Падборка тэматычных мемаў і жартаў.",
        },
        style: "Ribbon",
      },
      {
        id: "viral_02",
        text: {
          en: "Comics or drawn stories from real life.",
          ru: "Комиксы или рисованные истории из жизни.",
          be: "Коміксы ці намаляваныя гісторыі з жыцця.",
        },
        style: "Wave",
      },
      {
        id: "viral_03",
        text: {
          en: "Expectation vs reality at work or home.",
          ru: "Ожидание против реальности в профессии или быту.",
          be: "Чаканне супраць рэальнасці ў прафесіі ці побыце.",
        },
        style: "Arc",
      },
      {
        id: "viral_04",
        text: {
          en: "Types of clients, coworkers, or buyers.",
          ru: "Типы клиентов, коллег или покупателей.",
          be: "Тыпы кліентаў, калег ці пакупнікоў.",
        },
        style: "Dot",
      },
      {
        id: "viral_05",
        text: {
          en: "How niche trends evolved over 10 years.",
          ru: "Эволюция трендов в нише за последние 10 лет.",
          be: "Эвалюцыя трэндаў у нішы за апошнія 10 гадоў.",
        },
        style: "Line",
      },
      {
        id: "viral_06",
        text: {
          en: "Parodies of popular advice or clichés.",
          ru: "Пародии на популярные советы или клише.",
          be: "Пародыі на папулярныя парады ці клішэ.",
        },
        style: "Block",
      },
      {
        id: "viral_07",
        text: {
          en: "Bad advice on how not to do things.",
          ru: "Вредные советы, как точно не стоит делать.",
          be: "Шкодныя парады, як дакладна не варта рабіць.",
        },
        style: "Slab",
      },
      {
        id: "viral_08",
        text: {
          en: "Quotes from great people or characters.",
          ru: "Цитаты великих людей или персонажей с визуалом.",
          be: "Цытаты вялікіх людзей ці персанажаў з візуалам.",
        },
        style: "Thin",
      },
      {
        id: "viral_09",
        text: {
          en: "Aesthetic photo sets and moodboards.",
          ru: "Эстетичные фотоподборки и мудборды для вдохновения.",
          be: "Эстэтычныя фотападборкі і мудборды для натхнення.",
        },
        style: "Heavy",
      },
      {
        id: "viral_10",
        text: {
          en: "Then vs now nostalgic comparisons.",
          ru: "«Тогда и сейчас» — ностальгические сравнения.",
          be: "«Тады і зараз» — настальгічныя параўнанні.",
        },
        style: "Tall",
      },
      {
        id: "viral_11",
        text: {
          en: "Absurd questions with funny answers.",
          ru: "Абсурдные вопросы и смешные ответы на них.",
          be: "Абсурдныя пытанні і смешныя адказы на іх.",
        },
        style: "Compact",
      },
      {
        id: "viral_12",
        text: {
          en: "Chats that could only happen in your field.",
          ru: "Переписки, которые могли случиться только в вашей сфере.",
          be: "Перапіскі, якія маглі здарыцца толькі ў вашай сферы.",
        },
        style: "Focus",
      },
      {
        id: "viral_13",
        text: {
          en: "Playful horoscope for different person types.",
          ru: "Гороскоп или шутливый прогноз для разных типов людей.",
          be: "Гараскоп ці жартоўны прагноз для розных тыпаў людзей.",
        },
        style: "Hero",
      },
      {
        id: "viral_14",
        text: {
          en: "Weirdest or funniest cases from practice.",
          ru: "Подборка самых странных или смешных случаев из практики.",
          be: "Падборка самых дзіўных ці смешных выпадкаў з практыкі.",
        },
        style: "Hook",
      },
      {
        id: "viral_15",
        text: {
          en: "Optical illusions and visual tricks.",
          ru: "Визуальные иллюзии и обман зрения.",
          be: "Візуальныя ілюзіі і падман зроку.",
        },
        style: "Story",
      },
      {
        id: "viral_16",
        text: {
          en: "Most overrated and underrated things.",
          ru: "Рейтинг самых переоцененных и недооцененных вещей.",
          be: "Рэйтынг самых пераацэненых і недаацэненых рэчаў.",
        },
        style: "Proof",
      },
      {
        id: "viral_17",
        text: {
          en: "Reaction to loud news or world events.",
          ru: "Реакция на громкие новости или события в мире.",
          be: "Рэакцыя на гучныя навіны ці падзеі ў свеце.",
        },
        style: "Offer",
      },
      {
        id: "viral_18",
        text: {
          en: "Hidden meanings in films, logos, or art.",
          ru: "Скрытые смыслы в известных фильмах, логотипах или картинах.",
          be: "Схаваныя сэнсы ў вядомых фільмах, лагатыпах ці карцінах.",
        },
        style: "FAQ",
      },
      {
        id: "viral_19",
        text: {
          en: "Atmospheric phone wallpapers on the last slide.",
          ru: "Атмосферные обои для телефона на последнем слайде.",
          be: "Атмасферныя шпалеры для тэлефона на апошнім слайдзе.",
        },
        style: "Quiz",
      },
      {
        id: "viral_20",
        text: {
          en: "Aesthetic chat or note screenshot sets.",
          ru: "Подборка эстетичных скриншотов переписок или заметок.",
          be: "Падборка эстэтычных скрыншотаў перапісак ці нататак.",
        },
        style: "Viral",
      }
    ],
  }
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
