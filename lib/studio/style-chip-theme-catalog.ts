import type { LocalizedText } from "@/lib/studio/styles";
import type { StyleKey } from "@/lib/studio/style-keys";

export type StyleChipThemeSeed = {
  key: string;
  title: LocalizedText;
  prompt: LocalizedText;
};

export const STYLE_CHIP_THEME_CATALOG: Record<StyleKey, StyleChipThemeSeed[]> = {
  "aesthetic": [
    {
      "key": "morning-light",
      "title": {
        "en": "Morning light",
        "ru": "Утренний свет",
        "be": "Ранішняе святло"
      },
      "prompt": {
        "en": "Build a calm aesthetic carousel around morning light, texture, and one quiet headline.",
        "ru": "Собери спокойную эстетичную карусель про утренний свет, фактуру и один тихий заголовок.",
        "be": "Збяры спакойную эстэтычную карусель пра ранішняе святло, фактуру і адзін ціхі загаловак."
      }
    },
    {
      "key": "slow-ritual",
      "title": {
        "en": "Slow ritual",
        "ru": "Медленный ритуал",
        "be": "Павольны рытуал"
      },
      "prompt": {
        "en": "Show a slow daily ritual as a visual sequence with almost no copy.",
        "ru": "Покажи медленный ежедневный ритуал как визуальную последовательность почти без текста.",
        "be": "Пакажы павольны штодзённы рытуал як візуальную паслядоўнасць амаль без тэксту."
      }
    },
    {
      "key": "color-study",
      "title": {
        "en": "Color study",
        "ru": "Этюд цвета",
        "be": "Эцюд колеру"
      },
      "prompt": {
        "en": "Make a color study: one palette, repeated objects, and a short poetic line.",
        "ru": "Сделай этюд цвета: одна палитра, повторяющиеся объекты и короткая поэтичная строка.",
        "be": "Зрабі эцюд колеру: адна палітра, паўторныя аб’екты і кароткі паэтычны радок."
      }
    },
    {
      "key": "still-life",
      "title": {
        "en": "Still life",
        "ru": "Натюрморт",
        "be": "Нацюрморт"
      },
      "prompt": {
        "en": "Turn the topic into a still-life series with generous space and tactile details.",
        "ru": "Преврати тему в серию натюрмортов с воздухом и тактильными деталями.",
        "be": "Ператвары тэму ў серыю нацюрмортаў з паветрам і тактыльнымі дэталямі."
      }
    },
    {
      "key": "window-mood",
      "title": {
        "en": "Window mood",
        "ru": "Настроение у окна",
        "be": "Настрой ля акна"
      },
      "prompt": {
        "en": "Use window light and a quiet interior mood to tell the story.",
        "ru": "Используй свет из окна и тихое интерьерное настроение, чтобы рассказать историю.",
        "be": "Выкарыстай святло з акна і ціхі інтэр’ерны настрой, каб расказаць гісторыю."
      }
    },
    {
      "key": "fabric-detail",
      "title": {
        "en": "Fabric detail",
        "ru": "Деталь ткани",
        "be": "Дэталь тканіны"
      },
      "prompt": {
        "en": "Focus on fabric, grain, and close-up details instead of explanations.",
        "ru": "Сфокусируйся на ткани, зерне и крупных деталях вместо объяснений.",
        "be": "Сфакусуйся на тканіне, зерні і буйных дэталях замест тлумачэнняў."
      }
    },
    {
      "key": "city-pause",
      "title": {
        "en": "City pause",
        "ru": "Пауза в городе",
        "be": "Паўза ў горадзе"
      },
      "prompt": {
        "en": "Capture a pause in the city: one place, one feeling, one line of type.",
        "ru": "Поймай паузу в городе: одно место, одно чувство, одна строка.",
        "be": "Злаві паўзу ў горадзе: адно месца, адно пачуццё, адзін радок."
      }
    },
    {
      "key": "season-shift",
      "title": {
        "en": "Season shift",
        "ru": "Смена сезона",
        "be": "Змена сезону"
      },
      "prompt": {
        "en": "Show a seasonal shift through objects, light, and a restrained caption.",
        "ru": "Покажи смену сезона через предметы, свет и сдержанную подпись.",
        "be": "Пакажы змену сезону праз прадметы, святло і стрыманы подпіс."
      }
    },
    {
      "key": "table-setting",
      "title": {
        "en": "Table setting",
        "ru": "Сервировка",
        "be": "Сервіроўка"
      },
      "prompt": {
        "en": "Build an aesthetic table setting story with rhythm and negative space.",
        "ru": "Собери эстетичную историю сервировки с ритмом и пустым пространством.",
        "be": "Збяры эстэтычную гісторыю сервіроўкі з рытмам і пустой прасторай."
      }
    },
    {
      "key": "night-glow",
      "title": {
        "en": "Night glow",
        "ru": "Ночное свечение",
        "be": "Начное ззянне"
      },
      "prompt": {
        "en": "Use night glow, reflections, and a soft headline over full-bleed photos.",
        "ru": "Используй ночное свечение, отражения и мягкий заголовок поверх фото на весь слайд.",
        "be": "Выкарыстай начное ззянне, адлюстраванні і мяккі загаловак па-над фота на ўвесь слайд."
      }
    },
    {
      "key": "paper-notes",
      "title": {
        "en": "Paper notes",
        "ru": "Бумажные заметки",
        "be": "Папяровыя нататкі"
      },
      "prompt": {
        "en": "Style the carousel like annotated paper notes with elegant photo crops.",
        "ru": "Стилизуй карусель как бумажные заметки с аккуратными фото-кропами.",
        "be": "Стылізуй карусель як папяровыя нататкі з акуратнымі фота-кропамі."
      }
    },
    {
      "key": "scent-memory",
      "title": {
        "en": "Scent memory",
        "ru": "Память запаха",
        "be": "Памяць паху"
      },
      "prompt": {
        "en": "Tell a sensory story through scent memory, objects, and muted type.",
        "ru": "Расскажи сенсорную историю через память запаха, предметы и приглушённый шрифт.",
        "be": "Раскажы сэнсарную гісторыю праз памяць паху, прадметы і прыглушаны шрыфт."
      }
    },
    {
      "key": "linen-weekend",
      "title": {
        "en": "Linen weekend",
        "ru": "Льняные выходные",
        "be": "Ільняныя выходныя"
      },
      "prompt": {
        "en": "Create a linen-weekend mood: air, fabric, breakfast, and quiet luxury.",
        "ru": "Собери настроение льняных выходных: воздух, ткань, завтрак и тихая роскошь.",
        "be": "Збяры настрой ільняных выходных: паветра, тканіна, сняданак і ціхая раскоша."
      }
    },
    {
      "key": "gallery-wall",
      "title": {
        "en": "Gallery wall",
        "ru": "Стена галереи",
        "be": "Сцяна галерэі"
      },
      "prompt": {
        "en": "Arrange the topic like a gallery wall with captions that feel curated.",
        "ru": "Разложи тему как стену галереи с подписями, будто это кураторский отбор.",
        "be": "Раскладзі тэму як сцяну галерэі з подпісамі, нібы гэта куратарскі адбор."
      }
    },
    {
      "key": "after-rain",
      "title": {
        "en": "After rain",
        "ru": "После дождя",
        "be": "Пасля дажджу"
      },
      "prompt": {
        "en": "Show the world after rain: reflections, muted color, and one clean line.",
        "ru": "Покажи мир после дождя: отражения, приглушённый цвет и одна чистая строка.",
        "be": "Пакажы свет пасля дажджу: адлюстраванні, прыглушаны колер і адзін чысты радок."
      }
    }
  ],
  "base": [
    {
      "key": "plain-explain",
      "title": {
        "en": "Plain explanation",
        "ru": "Простое объяснение",
        "be": "Простае тлумачэнне"
      },
      "prompt": {
        "en": "Explain the topic in plain editorial language, one idea per slide.",
        "ru": "Объясни тему простым редакционным языком, одна мысль на слайд.",
        "be": "Растлумач тэму простай рэдакцыйнай мовай, адна думка на слайд."
      }
    },
    {
      "key": "why-it-matters",
      "title": {
        "en": "Why it matters",
        "ru": "Почему это важно",
        "be": "Чаму гэта важна"
      },
      "prompt": {
        "en": "Show why the topic matters now and what changes for the reader.",
        "ru": "Покажи, почему тема важна сейчас и что меняется для читателя.",
        "be": "Пакажы, чаму тэма важная зараз і што змяняецца для чытача."
      }
    },
    {
      "key": "three-points",
      "title": {
        "en": "Three key points",
        "ru": "Три главных пункта",
        "be": "Тры галоўныя пункты"
      },
      "prompt": {
        "en": "Structure the carousel as three key points with a short close.",
        "ru": "Собери карусель из трёх главных пунктов и короткого вывода.",
        "be": "Збяры карусель з трох галоўных пунктаў і кароткай высновы."
      }
    },
    {
      "key": "common-question",
      "title": {
        "en": "Common question",
        "ru": "Частый вопрос",
        "be": "Частае пытанне"
      },
      "prompt": {
        "en": "Start from the most common question and answer it without jargon.",
        "ru": "Начни с самого частого вопроса и ответь без жаргона.",
        "be": "Пачні з самага частага пытання і адкажы без жаргону."
      }
    },
    {
      "key": "simple-plan",
      "title": {
        "en": "Simple plan",
        "ru": "Простой план",
        "be": "Просты план"
      },
      "prompt": {
        "en": "Turn the topic into a simple plan the reader can follow this week.",
        "ru": "Преврати тему в простой план, который можно выполнить на этой неделе.",
        "be": "Ператвары тэму ў просты план, які можна выканаць на гэтым тыдні."
      }
    },
    {
      "key": "before-start",
      "title": {
        "en": "Before you start",
        "ru": "Перед стартом",
        "be": "Перад стартам"
      },
      "prompt": {
        "en": "List what to know before starting, then the first practical step.",
        "ru": "Перечисли, что знать до старта, и первый практический шаг.",
        "be": "Пералічы, што ведаць да старту, і першы практычны крок."
      }
    },
    {
      "key": "one-example",
      "title": {
        "en": "One clear example",
        "ru": "Один ясный пример",
        "be": "Адзін ясны прыклад"
      },
      "prompt": {
        "en": "Teach through one clear example and a takeaway the reader can reuse.",
        "ru": "Научи через один ясный пример и вывод, который можно использовать снова.",
        "be": "Навучы праз адзін ясны прыклад і выснову, якую можна выкарыстаць зноў."
      }
    },
    {
      "key": "do-dont",
      "title": {
        "en": "Do and don't",
        "ru": "Можно и нельзя",
        "be": "Можна і нельга"
      },
      "prompt": {
        "en": "Contrast what to do and what to skip, with a calm editorial tone.",
        "ru": "Сравни, что делать и что пропустить, в спокойном редакционном тоне.",
        "be": "Параўнай, што рабіць і што прапусціць, у спакойным рэдакцыйным тоне."
      }
    },
    {
      "key": "week-view",
      "title": {
        "en": "A week view",
        "ru": "Взгляд на неделю",
        "be": "Погляд на тыдзень"
      },
      "prompt": {
        "en": "Lay the topic out as a week view with one focus per day.",
        "ru": "Разложи тему как взгляд на неделю: один фокус на день.",
        "be": "Раскладзі тэму як погляд на тыдзень: адзін фокус на дзень."
      }
    },
    {
      "key": "reader-path",
      "title": {
        "en": "Reader path",
        "ru": "Путь читателя",
        "be": "Шлях чытача"
      },
      "prompt": {
        "en": "Guide the reader from confusion to a clear next action.",
        "ru": "Проведи читателя от путаницы к понятному следующему действию.",
        "be": "Праядзі чытача ад блытаніны да зразумелага наступнага дзеяння."
      }
    },
    {
      "key": "short-brief",
      "title": {
        "en": "Short brief",
        "ru": "Короткий бриф",
        "be": "Кароткі брыф"
      },
      "prompt": {
        "en": "Write the topic as a short brief: context, point, proof, close.",
        "ru": "Напиши тему как короткий бриф: контекст, мысль, доказательство, вывод.",
        "be": "Напішы тэму як кароткі брыф: кантэкст, думка, доказ, выснова."
      }
    },
    {
      "key": "useful-default",
      "title": {
        "en": "Useful default",
        "ru": "Полезный дефолт",
        "be": "Карысны дэфолт"
      },
      "prompt": {
        "en": "Give a useful default the reader can apply without extra tools.",
        "ru": "Дай полезный дефолт, который можно применить без лишних инструментов.",
        "be": "Дай карысны дэфолт, які можна ўжыць без лішніх інструментаў."
      }
    },
    {
      "key": "save-this",
      "title": {
        "en": "Save this",
        "ru": "Сохрани это",
        "be": "Захавай гэта"
      },
      "prompt": {
        "en": "Make a save-worthy carousel with a clean recap on the last slide.",
        "ru": "Сделай карусель, которую хочется сохранить, с чистыми итогами в конце.",
        "be": "Зрабі карусель, якую хочацца захаваць, з чыстымі вынікамі ў канцы."
      }
    },
    {
      "key": "open-close",
      "title": {
        "en": "Open and close",
        "ru": "Начало и вывод",
        "be": "Пачатак і выснова"
      },
      "prompt": {
        "en": "Open with a sharp statement and close with one reusable line.",
        "ru": "Начни с точной формулировки и закончи одной фразой, которую можно повторить.",
        "be": "Пачні з дакладнай фармулёўкі і скончы адной фразай, якую можна паўтарыць."
      }
    },
    {
      "key": "everyday-case",
      "title": {
        "en": "Everyday case",
        "ru": "Бытовой кейс",
        "be": "Бытавы кейс"
      },
      "prompt": {
        "en": "Ground the topic in an everyday case and a practical result.",
        "ru": "Привяжи тему к бытовому кейсу и практическому результату.",
        "be": "Прывяжы тэму да бытавога кейса і практычнага выніку."
      }
    }
  ],
  "cheatsheet": [
    {
      "key": "one-page",
      "title": {
        "en": "One-page sheet",
        "ru": "Шпаргалка на лист",
        "be": "Шпаргалка на ліст"
      },
      "prompt": {
        "en": "Compress the topic into a one-page cheat sheet with bold labels.",
        "ru": "Сожми тему в шпаргалку на один лист с жирными подписями.",
        "be": "Сцісні тэму ў шпаргалку на адзін ліст з тлустымі подпісамі."
      }
    },
    {
      "key": "formulas",
      "title": {
        "en": "Key formulas",
        "ru": "Ключевые формулы",
        "be": "Ключавыя формулы"
      },
      "prompt": {
        "en": "List the key formulas or rules as flat color blocks.",
        "ru": "Собери ключевые формулы или правила плоскими цветными блоками.",
        "be": "Збяры ключавыя формулы або правілы плоскімі каляровымі блокамі."
      }
    },
    {
      "key": "if-then",
      "title": {
        "en": "If / then",
        "ru": "Если / то",
        "be": "Калі / то"
      },
      "prompt": {
        "en": "Write if/then rules the reader can scan in seconds.",
        "ru": "Напиши правила «если / то», которые можно просмотреть за секунды.",
        "be": "Напішы правілы «калі / то», якія можна прагледзець за секунды."
      }
    },
    {
      "key": "pocket-rules",
      "title": {
        "en": "Pocket rules",
        "ru": "Карманные правила",
        "be": "Кішэнныя правілы"
      },
      "prompt": {
        "en": "Make pocket rules: short, numbered, easy to screenshot.",
        "ru": "Сделай карманные правила: коротко, по номерам, удобно скринить.",
        "be": "Зрабі кішэнныя правілы: коратка, па нумарах, зручна скрыніць."
      }
    },
    {
      "key": "quick-table",
      "title": {
        "en": "Quick table",
        "ru": "Быстрая таблица",
        "be": "Хуткая табліца"
      },
      "prompt": {
        "en": "Turn the topic into a quick comparison table with one takeaway.",
        "ru": "Преврати тему в быструю таблицу сравнения с одним выводом.",
        "be": "Ператвары тэму ў хуткую табліцу параўнання з адной высновай."
      }
    },
    {
      "key": "starter-kit",
      "title": {
        "en": "Starter kit",
        "ru": "Стартовый набор",
        "be": "Стартавы набор"
      },
      "prompt": {
        "en": "Build a starter kit: tools, defaults, and the first command.",
        "ru": "Собери стартовый набор: инструменты, дефолты и первая команда.",
        "be": "Збяры стартавы набор: інструменты, дэфолты і першая каманда."
      }
    },
    {
      "key": "cheat-codes",
      "title": {
        "en": "Cheat codes",
        "ru": "Чит-коды",
        "be": "Чыт-коды"
      },
      "prompt": {
        "en": "Share practical cheat codes without extra theory.",
        "ru": "Поделись практическими чит-кодами без лишней теории.",
        "be": "Падзяліся практычнымі чыт-кодамі без лішняй тэорыі."
      }
    },
    {
      "key": "label-map",
      "title": {
        "en": "Label map",
        "ru": "Карта ярлыков",
        "be": "Карта ярлыкоў"
      },
      "prompt": {
        "en": "Map the topic as labeled blocks a beginner can memorize.",
        "ru": "Разложи тему как карту ярлыков, которую новичок может запомнить.",
        "be": "Раскладзі тэму як карту ярлыкоў, якую пачатковец можа запомніць."
      }
    },
    {
      "key": "do-this",
      "title": {
        "en": "Do this first",
        "ru": "Сначала это",
        "be": "Спачатку гэта"
      },
      "prompt": {
        "en": "Give the exact first actions in a cheat-sheet layout.",
        "ru": "Дай точные первые действия в формате шпаргалки.",
        "be": "Дай дакладныя першыя дзеянні ў фармаце шпаргалкі."
      }
    },
    {
      "key": "symbols",
      "title": {
        "en": "Symbols decoded",
        "ru": "Расшифровка знаков",
        "be": "Расшыфроўка знакаў"
      },
      "prompt": {
        "en": "Decode the symbols, terms, or shortcuts of the topic.",
        "ru": "Расшифруй знаки, термины или шорткаты темы.",
        "be": "Расшыфруй знакі, тэрміны або шорткаты тэмы."
      }
    },
    {
      "key": "five-lines",
      "title": {
        "en": "Five lines",
        "ru": "Пять строк",
        "be": "Пяць радкоў"
      },
      "prompt": {
        "en": "Fit the whole topic into five high-contrast lines.",
        "ru": "Умести всю тему в пять контрастных строк.",
        "be": "Змясці ўсю тэму ў пяць кантрасных радкоў."
      }
    },
    {
      "key": "keep-handy",
      "title": {
        "en": "Keep handy",
        "ru": "Держи под рукой",
        "be": "Трымай пад рукой"
      },
      "prompt": {
        "en": "Make a keep-handy sheet with defaults and exceptions.",
        "ru": "Сделай шпаргалку под рукой: дефолты и исключения.",
        "be": "Зрабі шпаргалку пад рукой: дэфолты і выключэнні."
      }
    },
    {
      "key": "scan-order",
      "title": {
        "en": "Scan order",
        "ru": "Порядок чтения",
        "be": "Парадак чытання"
      },
      "prompt": {
        "en": "Show the scan order: what to look at first, second, third.",
        "ru": "Покажи порядок чтения: на что смотреть сначала, потом и дальше.",
        "be": "Пакажы парадак чытання: на што глядзець спачатку, потым і далей."
      }
    },
    {
      "key": "mini-index",
      "title": {
        "en": "Mini index",
        "ru": "Мини-оглавление",
        "be": "Міні-змест"
      },
      "prompt": {
        "en": "Build a mini index of the topic with jump-ready labels.",
        "ru": "Собери мини-оглавление темы с готовыми ярлыками.",
        "be": "Збяры міні-змест тэмы з гатовымі ярлыкамі."
      }
    },
    {
      "key": "last-slide-card",
      "title": {
        "en": "Last-slide card",
        "ru": "Карточка напоследок",
        "be": "Картка напрыканцы"
      },
      "prompt": {
        "en": "End with a dense last-slide card people will save.",
        "ru": "Закончи плотной карточкой, которую сохранят.",
        "be": "Скончы шчыльнай карткай, якую захаваюць."
      }
    }
  ],
  "checklist": [
    {
      "key": "today-list",
      "title": {
        "en": "Today list",
        "ru": "Список на сегодня",
        "be": "Спіс на сёння"
      },
      "prompt": {
        "en": "Make a checklist people can finish today, one action per slide.",
        "ru": "Сделай чеклист на сегодня: одно действие на слайд.",
        "be": "Зрабі чэкліст на сёння: адно дзеянне на слайд."
      }
    },
    {
      "key": "launch-check",
      "title": {
        "en": "Launch check",
        "ru": "Проверка перед запуском",
        "be": "Праверка перад запускам"
      },
      "prompt": {
        "en": "Build a pre-launch checklist with clear yes/no items.",
        "ru": "Собери чеклист перед запуском с пунктами да/нет.",
        "be": "Збяры чэкліст перад запускам з пунктамі так/не."
      }
    },
    {
      "key": "pack-list",
      "title": {
        "en": "Pack list",
        "ru": "Что взять",
        "be": "Што ўзяць"
      },
      "prompt": {
        "en": "Turn the topic into a packing or prep list with no fluff.",
        "ru": "Преврати тему в список подготовки без воды.",
        "be": "Ператвары тэму ў спіс падрыхтоўкі без вады."
      }
    },
    {
      "key": "review-pass",
      "title": {
        "en": "Review pass",
        "ru": "Проход проверки",
        "be": "Праход праверкі"
      },
      "prompt": {
        "en": "Write a review checklist: what to inspect before done.",
        "ru": "Напиши чеклист проверки: что осмотреть до готовности.",
        "be": "Напішы чэкліст праверкі: што агледзець да гатоўнасці."
      }
    },
    {
      "key": "morning-check",
      "title": {
        "en": "Morning check",
        "ru": "Утренняя проверка",
        "be": "Ранішняя праверка"
      },
      "prompt": {
        "en": "Create a short morning checklist with a calm pace.",
        "ru": "Собери короткий утренний чеклист в спокойном темпе.",
        "be": "Збяры кароткі ранішні чэкліст у спакойным тэмпе."
      }
    },
    {
      "key": "close-day",
      "title": {
        "en": "Close the day",
        "ru": "Закрыть день",
        "be": "Закрыць дзень"
      },
      "prompt": {
        "en": "Make an end-of-day checklist with a simple reset.",
        "ru": "Сделай чеклист закрытия дня с простым сбросом.",
        "be": "Зрабі чэкліст закрыцця дня з простым скідам."
      }
    },
    {
      "key": "first-hour",
      "title": {
        "en": "First hour",
        "ru": "Первый час",
        "be": "Першая гадзіна"
      },
      "prompt": {
        "en": "List the first-hour actions for a beginner.",
        "ru": "Перечисли действия первого часа для новичка.",
        "be": "Пералічы дзеянні першай гадзіны для пачаткоўца."
      }
    },
    {
      "key": "no-miss",
      "title": {
        "en": "Do not miss",
        "ru": "Не пропусти",
        "be": "Не прапусці"
      },
      "prompt": {
        "en": "Highlight the items people usually forget.",
        "ru": "Подсвети пункты, которые обычно забывают.",
        "be": "Падсвятлі пункты, якія звычайна забываюць."
      }
    },
    {
      "key": "audit-list",
      "title": {
        "en": "Audit list",
        "ru": "Список аудита",
        "be": "Спіс аўдыту"
      },
      "prompt": {
        "en": "Run the topic as an audit checklist: keep, fix, drop.",
        "ru": "Проведи тему как чеклист аудита: оставить, исправить, убрать.",
        "be": "Правядзі тэму як чэкліст аўдыту: пакінуць, выправіць, прыбраць."
      }
    },
    {
      "key": "handoff",
      "title": {
        "en": "Handoff list",
        "ru": "Список передачи",
        "be": "Спіс перадачы"
      },
      "prompt": {
        "en": "Make a handoff checklist so someone else can continue.",
        "ru": "Сделай чеклист передачи, чтобы другой человек мог продолжить.",
        "be": "Зрабі чэкліст перадачы, каб іншы чалавек мог працягнуць."
      }
    },
    {
      "key": "setup-check",
      "title": {
        "en": "Setup check",
        "ru": "Проверка настройки",
        "be": "Праверка налады"
      },
      "prompt": {
        "en": "Write a setup checklist from zero to ready.",
        "ru": "Напиши чеклист настройки от нуля до готовности.",
        "be": "Напішы чэкліст налады ад нуля да гатоўнасці."
      }
    },
    {
      "key": "quality-gate",
      "title": {
        "en": "Quality gate",
        "ru": "Контроль качества",
        "be": "Кантроль якасці"
      },
      "prompt": {
        "en": "Define a quality gate with pass/fail checks.",
        "ru": "Задай контроль качества с проверками прошло/нет.",
        "be": "Задай кантроль якасці з праверкамі прайшло/не."
      }
    },
    {
      "key": "travel-ready",
      "title": {
        "en": "Ready to go",
        "ru": "Готово к выходу",
        "be": "Гатова да выхаду"
      },
      "prompt": {
        "en": "Build a ready-to-go checklist with the last three checks.",
        "ru": "Собери чеклист готовности с тремя последними проверками.",
        "be": "Збяры чэкліст гатоўнасці з трыма апошнімі праверкамі."
      }
    },
    {
      "key": "weekly-reset",
      "title": {
        "en": "Weekly reset",
        "ru": "Недельный сброс",
        "be": "Тыднёвы скід"
      },
      "prompt": {
        "en": "Make a weekly reset checklist people can repeat.",
        "ru": "Сделай чеклист недельного сброса, который можно повторять.",
        "be": "Зрабі чэкліст тыднёвага скіду, які можна паўтараць."
      }
    },
    {
      "key": "final-tick",
      "title": {
        "en": "Final tick",
        "ru": "Финальная галочка",
        "be": "Фінальная галачка"
      },
      "prompt": {
        "en": "Close with a final tick list and a save prompt.",
        "ru": "Закончи финальным списком галочек и призывом сохранить.",
        "be": "Скончы фінальным спісам галачак і заклікам захаваць."
      }
    }
  ],
  "faq": [
    {
      "key": "top-questions",
      "title": {
        "en": "Top questions",
        "ru": "Главные вопросы",
        "be": "Галоўныя пытанні"
      },
      "prompt": {
        "en": "Answer the top questions people ask, one per slide.",
        "ru": "Ответь на главные вопросы, по одному на слайд.",
        "be": "Адкажы на галоўныя пытанні, па адным на слайд."
      }
    },
    {
      "key": "price-faq",
      "title": {
        "en": "Price FAQ",
        "ru": "FAQ про цену",
        "be": "FAQ пра цану"
      },
      "prompt": {
        "en": "Cover price questions with plain answers and no hedging.",
        "ru": "Закрой вопросы про цену прямыми ответами без увиливаний.",
        "be": "Закрый пытанні пра цану простымі адказамі без ухіленняў."
      }
    },
    {
      "key": "start-faq",
      "title": {
        "en": "How to start",
        "ru": "Как начать",
        "be": "Як пачаць"
      },
      "prompt": {
        "en": "Answer beginner start questions in a dense FAQ layout.",
        "ru": "Ответь на вопросы новичка о старте в плотном FAQ.",
        "be": "Адкажы на пытанні пачаткоўца пра старт у шчыльным FAQ."
      }
    },
    {
      "key": "time-faq",
      "title": {
        "en": "Time FAQ",
        "ru": "FAQ про сроки",
        "be": "FAQ пра тэрміны"
      },
      "prompt": {
        "en": "Explain timing, duration, and what happens next.",
        "ru": "Объясни сроки, длительность и что будет дальше.",
        "be": "Растлумач тэрміны, працягласць і што будзе далей."
      }
    },
    {
      "key": "fit-faq",
      "title": {
        "en": "Is it for me",
        "ru": "Это мне подходит?",
        "be": "Гэта мне падыходзіць?"
      },
      "prompt": {
        "en": "Answer fit questions: who it is for and who should skip.",
        "ru": "Ответь, кому это подходит и кому лучше пройти мимо.",
        "be": "Адкажы, каму гэта падыходзіць і каму лепш прайсці міма."
      }
    },
    {
      "key": "risk-faq",
      "title": {
        "en": "Risk FAQ",
        "ru": "FAQ про риски",
        "be": "FAQ пра рызыкі"
      },
      "prompt": {
        "en": "Address the main risks and the safer default.",
        "ru": "Разбери главные риски и более безопасный дефолт.",
        "be": "Разбяры галоўныя рызыкі і больш бяспечны дэфолт."
      }
    },
    {
      "key": "tool-faq",
      "title": {
        "en": "Tools FAQ",
        "ru": "FAQ про инструменты",
        "be": "FAQ пра інструменты"
      },
      "prompt": {
        "en": "Answer which tools are needed and which are optional.",
        "ru": "Ответь, какие инструменты нужны, а какие нет.",
        "be": "Адкажы, якія інструменты патрэбныя, а якія не."
      }
    },
    {
      "key": "result-faq",
      "title": {
        "en": "Result FAQ",
        "ru": "FAQ про результат",
        "be": "FAQ пра вынік"
      },
      "prompt": {
        "en": "Explain what result to expect and how to tell it worked.",
        "ru": "Объясни, какого результата ждать и как понять, что сработало.",
        "be": "Растлумач, якога выніку чакаць і як зразумець, што спрацавала."
      }
    },
    {
      "key": "myth-faq",
      "title": {
        "en": "Myth FAQ",
        "ru": "FAQ про мифы",
        "be": "FAQ пра міфы"
      },
      "prompt": {
        "en": "Turn common myths into FAQ answers with a fact close.",
        "ru": "Преврати частые мифы в ответы FAQ с фактическим выводом.",
        "be": "Ператвары частыя міфы ў адказы FAQ з фактычнай высновай."
      }
    },
    {
      "key": "support-faq",
      "title": {
        "en": "Support FAQ",
        "ru": "FAQ поддержки",
        "be": "FAQ падтрымкі"
      },
      "prompt": {
        "en": "Write support-style answers that remove friction.",
        "ru": "Напиши ответы в духе поддержки, которые снимают трение.",
        "be": "Напішы адказы ў духу падтрымкі, якія здымаюць трэнне."
      }
    },
    {
      "key": "compare-faq",
      "title": {
        "en": "Compare FAQ",
        "ru": "FAQ сравнения",
        "be": "FAQ параўнання"
      },
      "prompt": {
        "en": "Answer comparison questions without attacking alternatives.",
        "ru": "Ответь на вопросы сравнения без атаки на альтернативы.",
        "be": "Адкажы на пытанні параўнання без атакі на альтэрнатывы."
      }
    },
    {
      "key": "after-faq",
      "title": {
        "en": "After you buy",
        "ru": "После покупки",
        "be": "Пасля пакупкі"
      },
      "prompt": {
        "en": "Cover what happens after signup or purchase.",
        "ru": "Разбери, что происходит после регистрации или покупки.",
        "be": "Разбяры, што адбываецца пасля рэгістрацыі або пакупкі."
      }
    },
    {
      "key": "limit-faq",
      "title": {
        "en": "Limits FAQ",
        "ru": "FAQ про лимиты",
        "be": "FAQ пра ліміты"
      },
      "prompt": {
        "en": "State limits clearly and what to do when they are hit.",
        "ru": "Чётко обозначь лимиты и что делать, когда они достигнуты.",
        "be": "Выразна пазнач ліміты і што рабіць, калі яны дасягнуты."
      }
    },
    {
      "key": "privacy-faq",
      "title": {
        "en": "Privacy FAQ",
        "ru": "FAQ про данные",
        "be": "FAQ пра даныя"
      },
      "prompt": {
        "en": "Answer privacy and data questions in short FAQ cards.",
        "ru": "Ответь на вопросы про данные короткими карточками FAQ.",
        "be": "Адкажы на пытанні пра даныя кароткімі карткамі FAQ."
      }
    },
    {
      "key": "last-question",
      "title": {
        "en": "Last question",
        "ru": "Последний вопрос",
        "be": "Апошняе пытанне"
      },
      "prompt": {
        "en": "End with the question people ask last, then a next step.",
        "ru": "Закончи вопросом, который задают последним, и следующим шагом.",
        "be": "Скончы пытаннем, якое задаюць апошнім, і наступным крокам."
      }
    }
  ],
  "finish_phrase": [
    {
      "key": "complete-line",
      "title": {
        "en": "Complete the line",
        "ru": "Дополни строку",
        "be": "Дапоўні радок"
      },
      "prompt": {
        "en": "Start each slide with an unfinished phrase and finish it.",
        "ru": "Начни каждый слайд с незаконченной фразы и дополни её.",
        "be": "Пачні кожны слайд з незакончанай фразы і дапоўні яе."
      }
    },
    {
      "key": "i-wish",
      "title": {
        "en": "I wish I knew",
        "ru": "Жаль, что не знал",
        "be": "Шкада, што не ведаў"
      },
      "prompt": {
        "en": "Use “I wish I knew…” lines that finish with a useful truth.",
        "ru": "Используй строки «жаль, что не знал…» с полезной правдой в конце.",
        "be": "Выкарыстоўвай радкі «шкада, што не ведаў…» з карыснай праўдай у канцы."
      }
    },
    {
      "key": "the-real",
      "title": {
        "en": "The real reason",
        "ru": "Настоящая причина",
        "be": "Сапраўдная прычына"
      },
      "prompt": {
        "en": "Finish “the real reason is…” with a clear reveal.",
        "ru": "Дополни «настоящая причина в том, что…» ясным раскрытием.",
        "be": "Дапоўні «сапраўдная прычына ў тым, што…» ясным раскрыццём."
      }
    },
    {
      "key": "stop-saying",
      "title": {
        "en": "Stop saying",
        "ru": "Перестань говорить",
        "be": "Перастань казаць"
      },
      "prompt": {
        "en": "Finish “stop saying…” with a better phrase to use.",
        "ru": "Дополни «перестань говорить…» лучшей формулировкой.",
        "be": "Дапоўні «перастань казаць…» лепшай фармулёўкай."
      }
    },
    {
      "key": "if-only",
      "title": {
        "en": "If only",
        "ru": "Если бы только",
        "be": "Калі б толькі"
      },
      "prompt": {
        "en": "Play with “if only…” and land on a practical close.",
        "ru": "Поиграй с «если бы только…» и приди к практичному выводу.",
        "be": "Пагуляй з «калі б толькі…» і прыйдзі да практычнай высновы."
      }
    },
    {
      "key": "nobody-tells",
      "title": {
        "en": "Nobody tells you",
        "ru": "Никто не говорит",
        "be": "Ніхто не кажа"
      },
      "prompt": {
        "en": "Finish “nobody tells you…” with an insider line.",
        "ru": "Дополни «никто не говорит…» инсайдерской строкой.",
        "be": "Дапоўні «ніхто не кажа…» інсайдарскім радком."
      }
    },
    {
      "key": "looks-like",
      "title": {
        "en": "It looks like",
        "ru": "Выглядит как",
        "be": "Выглядае як"
      },
      "prompt": {
        "en": "Finish “it looks like…” then show what it actually is.",
        "ru": "Дополни «выглядит как…» и покажи, что это на самом деле.",
        "be": "Дапоўні «выглядае як…» і пакажы, што гэта насамрэч."
      }
    },
    {
      "key": "you-know",
      "title": {
        "en": "You know it when",
        "ru": "Поймёшь, когда",
        "be": "Зразумееш, калі"
      },
      "prompt": {
        "en": "Finish “you know it when…” with a recognizable sign.",
        "ru": "Дополни «поймёшь, когда…» узнаваемым признаком.",
        "be": "Дапоўні «зразумееш, калі…» пазнавальным прыкметай."
      }
    },
    {
      "key": "best-part",
      "title": {
        "en": "The best part",
        "ru": "Лучшая часть",
        "be": "Лепшая частка"
      },
      "prompt": {
        "en": "Finish “the best part is…” without hype.",
        "ru": "Дополни «лучшая часть в том, что…» без хайпа.",
        "be": "Дапоўні «лепшая частка ў тым, што…» без хайпу."
      }
    },
    {
      "key": "hard-truth",
      "title": {
        "en": "Hard truth",
        "ru": "Жёсткая правда",
        "be": "Жорсткая праўда"
      },
      "prompt": {
        "en": "Finish a hard-truth phrase and keep it useful.",
        "ru": "Дополни жёсткую правду и оставь её полезной.",
        "be": "Дапоўні жорсткую праўду і пакінь яе карыснай."
      }
    },
    {
      "key": "small-shift",
      "title": {
        "en": "A small shift",
        "ru": "Маленький сдвиг",
        "be": "Маленькі зрух"
      },
      "prompt": {
        "en": "Finish “a small shift that…” with one concrete change.",
        "ru": "Дополни «маленький сдвиг, который…» одним конкретным изменением.",
        "be": "Дапоўні «маленькі зрух, які…» адной канкрэтнай зменай."
      }
    },
    {
      "key": "before-you",
      "title": {
        "en": "Before you",
        "ru": "Прежде чем",
        "be": "Перш чым"
      },
      "prompt": {
        "en": "Finish “before you…” with the missing step.",
        "ru": "Дополни «прежде чем…» недостающим шагом.",
        "be": "Дапоўні «перш чым…» недастатковым крокам."
      }
    },
    {
      "key": "this-is-not",
      "title": {
        "en": "This is not",
        "ru": "Это не",
        "be": "Гэта не"
      },
      "prompt": {
        "en": "Finish “this is not…” then say what it actually is.",
        "ru": "Дополни «это не…» и скажи, чем это является.",
        "be": "Дапоўні «гэта не…» і скажы, чым гэта ёсць."
      }
    },
    {
      "key": "save-phrase",
      "title": {
        "en": "Save this phrase",
        "ru": "Сохрани фразу",
        "be": "Захавай фразу"
      },
      "prompt": {
        "en": "Build finish-the-phrase slides people will screenshot.",
        "ru": "Собери слайды «дополни фразу», которые захочется скринить.",
        "be": "Збяры слайды «дапоўні фразу», якія захочацца скрыніць."
      }
    },
    {
      "key": "final-blank",
      "title": {
        "en": "Final blank",
        "ru": "Последний пропуск",
        "be": "Апошні пропуск"
      },
      "prompt": {
        "en": "End with one last unfinished line and a memorable close.",
        "ru": "Закончи последней незаконченной строкой и запоминающимся выводом.",
        "be": "Скончы апошнім незакончаным радком і памятнай высновай."
      }
    }
  ],
  "flash_sale": [
    {
      "key": "tonight-only",
      "title": {
        "en": "Tonight only",
        "ru": "Только сегодня",
        "be": "Толькі сёння"
      },
      "prompt": {
        "en": "Build a flash-sale carousel with urgency, offer, and a clear CTA.",
        "ru": "Собери карусель flash sale: срочность, оффер и понятный CTA.",
        "be": "Збяры карусель flash sale: тэрміновасць, офер і зразумелы CTA."
      }
    },
    {
      "key": "price-drop",
      "title": {
        "en": "Price drop",
        "ru": "Снижение цены",
        "be": "Зніжэнне цаны"
      },
      "prompt": {
        "en": "Lead with the price drop, then proof and the deadline.",
        "ru": "Начни со снижения цены, затем доказательство и дедлайн.",
        "be": "Пачні са зніжэння цаны, потым доказ і дэдлайн."
      }
    },
    {
      "key": "limited-stock",
      "title": {
        "en": "Limited stock",
        "ru": "Мало мест",
        "be": "Мала месцаў"
      },
      "prompt": {
        "en": "Use limited stock or seats without fake scarcity.",
        "ru": "Используй ограниченный остаток или места без фальшивого дефицита.",
        "be": "Выкарыстай абмежаваны рэшт або месцы без фальшывага дэфіцыту."
      }
    },
    {
      "key": "bundle-deal",
      "title": {
        "en": "Bundle deal",
        "ru": "Набор со скидкой",
        "be": "Набор са зніжкай"
      },
      "prompt": {
        "en": "Present a bundle: what is inside, old price, new price.",
        "ru": "Покажи набор: что внутри, старая цена, новая цена.",
        "be": "Пакажы набор: што ўнутры, старая цана, новая цана."
      }
    },
    {
      "key": "first-buyers",
      "title": {
        "en": "First buyers",
        "ru": "Первые покупатели",
        "be": "Першыя пакупнікі"
      },
      "prompt": {
        "en": "Make an offer for first buyers with a simple reason to act now.",
        "ru": "Сделай оффер для первых покупателей с простой причиной действовать сейчас.",
        "be": "Зрабі офер для першых пакупнікоў з простай прычынай дзейнічаць зараз."
      }
    },
    {
      "key": "weekend-sale",
      "title": {
        "en": "Weekend sale",
        "ru": "Скидка выходных",
        "be": "Зніжка выходных"
      },
      "prompt": {
        "en": "Frame a weekend sale with dates, offer, and how to claim.",
        "ru": "Собери скидку выходных: даты, оффер и как получить.",
        "be": "Збяры зніжку выходных: даты, офер і як атрымаць."
      }
    },
    {
      "key": "bonus-stack",
      "title": {
        "en": "Bonus stack",
        "ru": "Стопка бонусов",
        "be": "Стос бонусаў"
      },
      "prompt": {
        "en": "Stack bonuses clearly so the offer feels complete.",
        "ru": "Собери бонусы так, чтобы оффер выглядел цельным.",
        "be": "Збяры бонусы так, каб офер выглядаў цэльным."
      }
    },
    {
      "key": "last-call",
      "title": {
        "en": "Last call",
        "ru": "Последний зов",
        "be": "Апошні кліч"
      },
      "prompt": {
        "en": "Write a last-call sequence: reminder, proof, deadline, CTA.",
        "ru": "Напиши последовательность последнего зова: напоминание, доказательство, дедлайн, CTA.",
        "be": "Напішы паслядоўнасць апошняга клічу: напамін, доказ, дэдлайн, CTA."
      }
    },
    {
      "key": "why-now",
      "title": {
        "en": "Why now",
        "ru": "Почему сейчас",
        "be": "Чаму зараз"
      },
      "prompt": {
        "en": "Answer why the offer is timely without shouting.",
        "ru": "Ответь, почему оффер актуален сейчас, без крика.",
        "be": "Адкажы, чаму офер актуальны зараз, без крыку."
      }
    },
    {
      "key": "what-you-get",
      "title": {
        "en": "What you get",
        "ru": "Что получите",
        "be": "Што атрымаеце"
      },
      "prompt": {
        "en": "List what the buyer gets, slide by slide.",
        "ru": "Перечисли, что получит покупатель, слайд за слайдом.",
        "be": "Пералічы, што атрымае пакупнік, слайд за слайдам."
      }
    },
    {
      "key": "social-proof",
      "title": {
        "en": "Buyer proof",
        "ru": "Доказательства покупателей",
        "be": "Доказы пакупнікоў"
      },
      "prompt": {
        "en": "Add short buyer proof next to the offer.",
        "ru": "Добавь короткие доказательства покупателей рядом с оффером.",
        "be": "Дадай кароткія доказы пакупнікоў побач з оферам."
      }
    },
    {
      "key": "faq-sale",
      "title": {
        "en": "Sale FAQ",
        "ru": "FAQ распродажи",
        "be": "FAQ распродажу"
      },
      "prompt": {
        "en": "Close sale objections: refunds, access, deadline.",
        "ru": "Закрой возражения распродажи: возврат, доступ, дедлайн.",
        "be": "Закрый пярэчанні распродажу: вяртанне, доступ, дэдлайн."
      }
    },
    {
      "key": "code-reveal",
      "title": {
        "en": "Code reveal",
        "ru": "Показ кода",
        "be": "Паказ кода"
      },
      "prompt": {
        "en": "Reveal the code or link and the exact next step.",
        "ru": "Покажи код или ссылку и точный следующий шаг.",
        "be": "Пакажы код або спасылку і дакладны наступны крок."
      }
    },
    {
      "key": "compare-value",
      "title": {
        "en": "Value vs price",
        "ru": "Ценность и цена",
        "be": "Каштоўнасць і цана"
      },
      "prompt": {
        "en": "Compare value and price so the deal is obvious.",
        "ru": "Сравни ценность и цену, чтобы выгода была очевидной.",
        "be": "Параўнай каштоўнасць і цану, каб выгада была відавочнай."
      }
    },
    {
      "key": "claim-now",
      "title": {
        "en": "Claim now",
        "ru": "Забрать сейчас",
        "be": "Забраць зараз"
      },
      "prompt": {
        "en": "End with a clean claim-now slide and the deadline.",
        "ru": "Закончи чистым слайдом «забрать сейчас» и дедлайном.",
        "be": "Скончы чыстым слайдам «забраць зараз» і дэдлайнам."
      }
    }
  ],
  "hidden_features": [
    {
      "key": "secret-toggle",
      "title": {
        "en": "Secret toggle",
        "ru": "Скрытый переключатель",
        "be": "Схаваны пераключальнік"
      },
      "prompt": {
        "en": "Reveal a hidden toggle and what it changes.",
        "ru": "Покажи скрытый переключатель и что он меняет.",
        "be": "Пакажы схаваны пераключальнік і што ён змяняе."
      }
    },
    {
      "key": "power-user",
      "title": {
        "en": "Power-user trick",
        "ru": "Трюк для своих",
        "be": "Трук для сваіх"
      },
      "prompt": {
        "en": "Share a power-user trick most people miss.",
        "ru": "Поделись трюком, который большинство пропускает.",
        "be": "Падзяліся трукам, які большасць прапускае."
      }
    },
    {
      "key": "menu-path",
      "title": {
        "en": "Hidden menu path",
        "ru": "Скрытый путь в меню",
        "be": "Схаваны шлях у меню"
      },
      "prompt": {
        "en": "Show the exact path to a hidden feature.",
        "ru": "Покажи точный путь к скрытой функции.",
        "be": "Пакажы дакладны шлях да схаванай функцыі."
      }
    },
    {
      "key": "shortcut",
      "title": {
        "en": "Hidden shortcut",
        "ru": "Скрытый шорткат",
        "be": "Схаваны шорткат"
      },
      "prompt": {
        "en": "Teach a shortcut that saves a repeated action.",
        "ru": "Научи шорткату, который экономит повторяющееся действие.",
        "be": "Навучы шорткату, які эканоміць паўторнае дзеянне."
      }
    },
    {
      "key": "default-off",
      "title": {
        "en": "Default is off",
        "ru": "По умолчанию выкл.",
        "be": "Па змаўчанні выкл."
      },
      "prompt": {
        "en": "Show a useful setting that ships turned off.",
        "ru": "Покажи полезную настройку, которая выключена по умолчанию.",
        "be": "Пакажы карысную наладу, якая выключаная па змаўчанні."
      }
    },
    {
      "key": "export-trick",
      "title": {
        "en": "Export trick",
        "ru": "Трюк экспорта",
        "be": "Трук экспарту"
      },
      "prompt": {
        "en": "Reveal a hidden export or share option.",
        "ru": "Покажи скрытую опцию экспорта или шаринга.",
        "be": "Пакажы схаваную опцыю экспарту або шарынгу."
      }
    },
    {
      "key": "search-operator",
      "title": {
        "en": "Search operator",
        "ru": "Оператор поиска",
        "be": "Аператар пошуку"
      },
      "prompt": {
        "en": "Teach a search operator people never use.",
        "ru": "Научи оператору поиска, которым почти не пользуются.",
        "be": "Навучы аператару пошуку, якім амаль не карыстаюцца."
      }
    },
    {
      "key": "batch-action",
      "title": {
        "en": "Batch action",
        "ru": "Пакетное действие",
        "be": "Пакетнае дзеянне"
      },
      "prompt": {
        "en": "Show a batch action that replaces manual work.",
        "ru": "Покажи пакетное действие вместо ручной работы.",
        "be": "Пакажы пакетнае дзеянне замест ручной працы."
      }
    },
    {
      "key": "view-mode",
      "title": {
        "en": "Hidden view",
        "ru": "Скрытый вид",
        "be": "Схаваны выгляд"
      },
      "prompt": {
        "en": "Reveal a view mode that makes the work clearer.",
        "ru": "Покажи режим вида, который делает работу понятнее.",
        "be": "Пакажы рэжым выгляду, які робіць працу зразумелай."
      }
    },
    {
      "key": "template-slot",
      "title": {
        "en": "Template slot",
        "ru": "Слот шаблона",
        "be": "Слот шаблона"
      },
      "prompt": {
        "en": "Show a hidden template or preset slot.",
        "ru": "Покажи скрытый слот шаблона или пресета.",
        "be": "Пакажы схаваны слот шаблона або прэсета."
      }
    },
    {
      "key": "undo-history",
      "title": {
        "en": "History trick",
        "ru": "Трюк истории",
        "be": "Трук гісторыі"
      },
      "prompt": {
        "en": "Reveal history or version tricks people miss.",
        "ru": "Покажи трюки истории или версий, которые пропускают.",
        "be": "Пакажы трукі гісторыі або версій, якія прапускаюць."
      }
    },
    {
      "key": "mobile-only",
      "title": {
        "en": "Mobile-only find",
        "ru": "Находка в мобилке",
        "be": "Знаходка ў мабілцы"
      },
      "prompt": {
        "en": "Share a hidden mobile feature with the tap path.",
        "ru": "Поделись скрытой мобильной функцией и путём нажатий.",
        "be": "Падзяліся схаванай мабільнай функцыяй і шляхам націскаў."
      }
    },
    {
      "key": "collab-find",
      "title": {
        "en": "Collab find",
        "ru": "Находка для команды",
        "be": "Знаходка для каманды"
      },
      "prompt": {
        "en": "Reveal a collaboration feature hidden in plain sight.",
        "ru": "Покажи командную функцию, спрятанную на виду.",
        "be": "Пакажы камандную функцыю, схаваную навідавоку."
      }
    },
    {
      "key": "privacy-switch",
      "title": {
        "en": "Privacy switch",
        "ru": "Переключатель приватности",
        "be": "Пераключальнік прыватнасці"
      },
      "prompt": {
        "en": "Show a privacy switch and when to use it.",
        "ru": "Покажи переключатель приватности и когда его включать.",
        "be": "Пакажы пераключальнік прыватнасці і калі яго ўключаць."
      }
    },
    {
      "key": "save-feature",
      "title": {
        "en": "Save this feature",
        "ru": "Сохрани эту функцию",
        "be": "Захавай гэтую функцыю"
      },
      "prompt": {
        "en": "End with a recap of hidden features worth saving.",
        "ru": "Закончи итогами скрытых функций, которые стоит сохранить.",
        "be": "Скончы вынікамі схаваных функцый, якія варта захаваць."
      }
    }
  ],
  "hot_take": [
    {
      "key": "unpopular",
      "title": {
        "en": "Unpopular opinion",
        "ru": "Непопулярное мнение",
        "be": "Непапулярнае меркаванне"
      },
      "prompt": {
        "en": "Open with an unpopular opinion and defend it in three beats.",
        "ru": "Начни с непопулярного мнения и защити его в трёх тактах.",
        "be": "Пачні з непапулярнага меркавання і абарані яго ў трох тактах."
      }
    },
    {
      "key": "stop-advice",
      "title": {
        "en": "Stop this advice",
        "ru": "Хватит этого совета",
        "be": "Хопіць гэтай парады"
      },
      "prompt": {
        "en": "Call out tired advice and replace it with a sharper take.",
        "ru": "Разбери уставший совет и замени его более точным мнением.",
        "be": "Разбяры стомленую параду і замяні яе больш дакладным меркаваннем."
      }
    },
    {
      "key": "industry-lie",
      "title": {
        "en": "Industry lie",
        "ru": "Ложь индустрии",
        "be": "Хлусня індустрыі"
      },
      "prompt": {
        "en": "Name a common industry lie and the better default.",
        "ru": "Назови частую ложь индустрии и лучший дефолт.",
        "be": "Назаві частую хлусню індустрыі і лепшы дэфолт."
      }
    },
    {
      "key": "overrated",
      "title": {
        "en": "Overrated",
        "ru": "Переоценено",
        "be": "Пераацэнена"
      },
      "prompt": {
        "en": "Say what is overrated and what to do instead.",
        "ru": "Скажи, что переоценено, и что делать вместо этого.",
        "be": "Скажы, што пераацэнена, і што рабіць замест гэтага."
      }
    },
    {
      "key": "underrated",
      "title": {
        "en": "Underrated",
        "ru": "Недооценено",
        "be": "Недаацэнена"
      },
      "prompt": {
        "en": "Defend an underrated practice with a concrete reason.",
        "ru": "Защити недооценённую практику конкретной причиной.",
        "be": "Абарані недаацэненую практыку канкрэтнай прычынай."
      }
    },
    {
      "key": "hard-no",
      "title": {
        "en": "Hard no",
        "ru": "Жёсткое нет",
        "be": "Жорсткае не"
      },
      "prompt": {
        "en": "Give a hard no and the condition when it becomes a yes.",
        "ru": "Дай жёсткое нет и условие, когда это становится да.",
        "be": "Дай жорсткае не і ўмову, калі гэта становіцца так."
      }
    },
    {
      "key": "false-metric",
      "title": {
        "en": "False metric",
        "ru": "Ложная метрика",
        "be": "Ілжывая метрыка"
      },
      "prompt": {
        "en": "Attack a vanity metric and name a better one.",
        "ru": "Разбери тщеславную метрику и назови лучшую.",
        "be": "Разбяры пыхлівую метрыку і назаві лепшую."
      }
    },
    {
      "key": "beginner-trap",
      "title": {
        "en": "Beginner trap",
        "ru": "Ловушка новичка",
        "be": "Пастка пачаткоўца"
      },
      "prompt": {
        "en": "Name a beginner trap and the hotter, simpler take.",
        "ru": "Назови ловушку новичка и более острое простое мнение.",
        "be": "Назаві пастку пачаткоўца і больш вострае простае меркаванне."
      }
    },
    {
      "key": "trend-doubt",
      "title": {
        "en": "Trend doubt",
        "ru": "Сомнение в тренде",
        "be": "Сумнеў у трэндзе"
      },
      "prompt": {
        "en": "Doubt a trend and say what still works.",
        "ru": "Усомнись в тренде и скажи, что всё ещё работает.",
        "be": "Засумнявайся ў трэндзе і скажы, што ўсё яшчэ працуе."
      }
    },
    {
      "key": "price-take",
      "title": {
        "en": "Price take",
        "ru": "Мнение о цене",
        "be": "Меркаванне пра цану"
      },
      "prompt": {
        "en": "Give a sharp take on price, value, and who should pay.",
        "ru": "Дай острое мнение о цене, ценности и кто должен платить.",
        "be": "Дай вострае меркаванне пра цану, каштоўнасць і хто павінен плаціць."
      }
    },
    {
      "key": "speed-take",
      "title": {
        "en": "Speed take",
        "ru": "Мнение о скорости",
        "be": "Меркаванне пра хуткасць"
      },
      "prompt": {
        "en": "Argue that slower can be better, with a practical close.",
        "ru": "Докажи, что медленнее может быть лучше, с практичным выводом.",
        "be": "Дакажы, што павольней можа быць лепш, з практычнай высновай."
      }
    },
    {
      "key": "tool-take",
      "title": {
        "en": "Tool take",
        "ru": "Мнение об инструменте",
        "be": "Меркаванне пра інструмент"
      },
      "prompt": {
        "en": "Give a hot take on a popular tool without a rant.",
        "ru": "Дай острое мнение о популярном инструменте без нытья.",
        "be": "Дай вострае меркаванне пра папулярны інструмент без ныцця."
      }
    },
    {
      "key": "rule-break",
      "title": {
        "en": "Break this rule",
        "ru": "Сломай это правило",
        "be": "Зламай гэтае правіла"
      },
      "prompt": {
        "en": "Name a rule worth breaking and when not to.",
        "ru": "Назови правило, которое стоит сломать, и когда нет.",
        "be": "Назаві правіла, якое варта зламаць, і калі не."
      }
    },
    {
      "key": "audience-take",
      "title": {
        "en": "Audience take",
        "ru": "Мнение об аудитории",
        "be": "Меркаванне пра аўдыторыю"
      },
      "prompt": {
        "en": "Say who the usual advice actually ignores.",
        "ru": "Скажи, кого обычный совет на самом деле игнорирует.",
        "be": "Скажы, каго звычайная парада насамрэч ігнаруе."
      }
    },
    {
      "key": "final-stance",
      "title": {
        "en": "Final stance",
        "ru": "Финальная позиция",
        "be": "Фінальная пазіцыя"
      },
      "prompt": {
        "en": "Close with a memorable stance people can quote.",
        "ru": "Закончи запоминающейся позицией, которую можно процитировать.",
        "be": "Скончы памятнай пазіцыяй, якую можна працытаваць."
      }
    }
  ],
  "industry_secrets": [
    {
      "key": "behind-door",
      "title": {
        "en": "Behind the door",
        "ru": "За дверью",
        "be": "За дзвярыма"
      },
      "prompt": {
        "en": "Show what happens behind the scenes, step by step.",
        "ru": "Покажи, что происходит за кулисами, шаг за шагом.",
        "be": "Пакажы, што адбываецца за кулісамі, крок за крокам."
      }
    },
    {
      "key": "pricing-secret",
      "title": {
        "en": "Pricing secret",
        "ru": "Секрет цены",
        "be": "Сакрэт цаны"
      },
      "prompt": {
        "en": "Explain how pricing is actually built in this field.",
        "ru": "Объясни, как на самом деле собирается цена в этой сфере.",
        "be": "Растлумач, як насамрэч збіраецца цана ў гэтай сферы."
      }
    },
    {
      "key": "who-decides",
      "title": {
        "en": "Who decides",
        "ru": "Кто решает",
        "be": "Хто вырашае"
      },
      "prompt": {
        "en": "Reveal who actually makes the decision.",
        "ru": "Покажи, кто на самом деле принимает решение.",
        "be": "Пакажы, хто насамрэч прымае рашэнне."
      }
    },
    {
      "key": "hidden-cost",
      "title": {
        "en": "Hidden cost",
        "ru": "Скрытая стоимость",
        "be": "Схаваны кошт"
      },
      "prompt": {
        "en": "Name the hidden cost people discover too late.",
        "ru": "Назови скрытую стоимость, которую замечают слишком поздно.",
        "be": "Назаві схаваны кошт, які заўважаюць занадта позна."
      }
    },
    {
      "key": "brief-truth",
      "title": {
        "en": "Brief truth",
        "ru": "Правда брифа",
        "be": "Праўда брыфа"
      },
      "prompt": {
        "en": "Show what a real brief looks like versus the public one.",
        "ru": "Покажи, как выглядит настоящий бриф в отличие от публичного.",
        "be": "Пакажы, як выглядае сапраўдны брыф у адрозненне ад публічнага."
      }
    },
    {
      "key": "timeline-secret",
      "title": {
        "en": "Timeline secret",
        "ru": "Секрет сроков",
        "be": "Сакрэт тэрмінаў"
      },
      "prompt": {
        "en": "Reveal why timelines slip and what insiders plan for.",
        "ru": "Покажи, почему срываются сроки и к чему готовятся свои.",
        "be": "Пакажы, чаму зрываюцца тэрміны і да чаго рыхтуюцца свае."
      }
    },
    {
      "key": "quality-tell",
      "title": {
        "en": "Quality tell",
        "ru": "Признак качества",
        "be": "Прыкмета якасці"
      },
      "prompt": {
        "en": "Share the tell that separates good work from noise.",
        "ru": "Поделись признаком, который отличает хорошую работу от шума.",
        "be": "Падзяліся прыкметай, якая адрознівае добрую працу ад шуму."
      }
    },
    {
      "key": "client-secret",
      "title": {
        "en": "Client secret",
        "ru": "Секрет клиента",
        "be": "Сакрэт кліента"
      },
      "prompt": {
        "en": "Explain what clients rarely say out loud.",
        "ru": "Объясни, что клиенты редко говорят вслух.",
        "be": "Растлумач, што кліенты рэдка кажуць уголас."
      }
    },
    {
      "key": "tool-stack",
      "title": {
        "en": "Real tool stack",
        "ru": "Настоящий стек",
        "be": "Сапраўдны стэк"
      },
      "prompt": {
        "en": "Show the real tool stack, not the marketing one.",
        "ru": "Покажи настоящий стек инструментов, а не маркетинговый.",
        "be": "Пакажы сапраўдны стэк інструментаў, а не маркетынгавы."
      }
    },
    {
      "key": "hiring-secret",
      "title": {
        "en": "Hiring secret",
        "ru": "Секрет найма",
        "be": "Сакрэт найму"
      },
      "prompt": {
        "en": "Reveal what actually gets someone hired or chosen.",
        "ru": "Покажи, что на самом деле помогает получить работу или выбор.",
        "be": "Пакажы, што насамрэч дапамагае атрымаць працу або выбар."
      }
    },
    {
      "key": "margin-secret",
      "title": {
        "en": "Margin secret",
        "ru": "Секрет маржи",
        "be": "Сакрэт маржы"
      },
      "prompt": {
        "en": "Explain where margin is made and where it leaks.",
        "ru": "Объясни, где создаётся маржа и где она утекает.",
        "be": "Растлумач, дзе ствараецца маржа і дзе яна ўцякае."
      }
    },
    {
      "key": "review-secret",
      "title": {
        "en": "Review secret",
        "ru": "Секрет ревью",
        "be": "Сакрэт рэв’ю"
      },
      "prompt": {
        "en": "Show how insiders review work before it ships.",
        "ru": "Покажи, как свои проверяют работу до релиза.",
        "be": "Пакажы, як свае правяраюць працу да рэлізу."
      }
    },
    {
      "key": "network-secret",
      "title": {
        "en": "Network secret",
        "ru": "Секрет связей",
        "be": "Сакрэт сувязяў"
      },
      "prompt": {
        "en": "Explain how introductions and trust actually work.",
        "ru": "Объясни, как на самом деле работают знакомства и доверие.",
        "be": "Растлумач, як насамрэч працуюць знаёмствы і давер."
      }
    },
    {
      "key": "failure-secret",
      "title": {
        "en": "Failure secret",
        "ru": "Секрет провала",
        "be": "Сакрэт правалу"
      },
      "prompt": {
        "en": "Share a failure pattern insiders already know.",
        "ru": "Поделись паттерном провала, который свои уже знают.",
        "be": "Падзяліся патэрнам правалу, які свае ўжо ведаюць."
      }
    },
    {
      "key": "keep-secret",
      "title": {
        "en": "Keep this",
        "ru": "Оставь себе",
        "be": "Пакінь сабе"
      },
      "prompt": {
        "en": "Close with the one secret worth remembering.",
        "ru": "Закончи одним секретом, который стоит запомнить.",
        "be": "Скончы адным сакрэтам, які варта запомніць."
      }
    }
  ],
  "lifehacks": [
    {
      "key": "two-minute",
      "title": {
        "en": "Two-minute hack",
        "ru": "Лайфхак на 2 минуты",
        "be": "Лайфхак на 2 хвіліны"
      },
      "prompt": {
        "en": "Share a two-minute lifehack with the exact steps.",
        "ru": "Поделись лайфхаком на две минуты с точными шагами.",
        "be": "Падзяліся лайфхакам на дзве хвіліны з дакладнымі крокамі."
      }
    },
    {
      "key": "kitchen-hack",
      "title": {
        "en": "Kitchen hack",
        "ru": "Кухонный лайфхак",
        "be": "Кухонны лайфхак"
      },
      "prompt": {
        "en": "Show a kitchen hack that saves time or mess.",
        "ru": "Покажи кухонный лайфхак, который экономит время или уборку.",
        "be": "Пакажы кухонны лайфхак, які эканоміць час або прыбіранне."
      }
    },
    {
      "key": "desk-hack",
      "title": {
        "en": "Desk hack",
        "ru": "Лайфхак для стола",
        "be": "Лайфхак для стала"
      },
      "prompt": {
        "en": "Give a desk or work hack people can try today.",
        "ru": "Дай лайфхак для стола или работы, который можно попробовать сегодня.",
        "be": "Дай лайфхак для стала або працы, які можна паспрабаваць сёння."
      }
    },
    {
      "key": "phone-hack",
      "title": {
        "en": "Phone hack",
        "ru": "Лайфхак для телефона",
        "be": "Лайфхак для тэлефона"
      },
      "prompt": {
        "en": "Share a phone setting or trick that removes friction.",
        "ru": "Поделись настройкой или трюком телефона, который снимает трение.",
        "be": "Падзяліся наладай або трукам тэлефона, які здымае трэнне."
      }
    },
    {
      "key": "travel-hack",
      "title": {
        "en": "Travel hack",
        "ru": "Лайфхак в дороге",
        "be": "Лайфхак у дарозе"
      },
      "prompt": {
        "en": "Show a travel hack that makes the trip smoother.",
        "ru": "Покажи лайфхак в дороге, который делает поездку проще.",
        "be": "Пакажы лайфхак у дарозе, які робіць паездку прасцейшай."
      }
    },
    {
      "key": "money-hack",
      "title": {
        "en": "Money hack",
        "ru": "Денежный лайфхак",
        "be": "Грашовы лайфхак"
      },
      "prompt": {
        "en": "Give a practical money hack without guru talk.",
        "ru": "Дай практичный денежный лайфхак без гуру-тона.",
        "be": "Дай практычны грашовы лайфхак без гуру-тону."
      }
    },
    {
      "key": "sleep-hack",
      "title": {
        "en": "Sleep hack",
        "ru": "Лайфхак для сна",
        "be": "Лайфхак для сну"
      },
      "prompt": {
        "en": "Share a small sleep hack with a clear routine.",
        "ru": "Поделись небольшим лайфхаком для сна с понятной рутиной.",
        "be": "Падзяліся невялікім лайфхакам для сну з зразумелай руцінай."
      }
    },
    {
      "key": "focus-hack",
      "title": {
        "en": "Focus hack",
        "ru": "Лайфхак фокуса",
        "be": "Лайфхак фокусу"
      },
      "prompt": {
        "en": "Show a focus hack that works in a noisy day.",
        "ru": "Покажи лайфхак фокуса, который работает в шумный день.",
        "be": "Пакажы лайфхак фокусу, які працуе ў шумны дзень."
      }
    },
    {
      "key": "clean-hack",
      "title": {
        "en": "Cleaning hack",
        "ru": "Лайфхак уборки",
        "be": "Лайфхак прыбірання"
      },
      "prompt": {
        "en": "Give a cleaning hack with the tool and the motion.",
        "ru": "Дай лайфхак уборки: инструмент и движение.",
        "be": "Дай лайфхак прыбірання: інструмент і рух."
      }
    },
    {
      "key": "note-hack",
      "title": {
        "en": "Note hack",
        "ru": "Лайфхак заметок",
        "be": "Лайфхак нататак"
      },
      "prompt": {
        "en": "Share a note-taking hack that is easy to repeat.",
        "ru": "Поделись лайфхаком заметок, который легко повторить.",
        "be": "Падзяліся лайфхакам нататак, які лёгка паўтарыць."
      }
    },
    {
      "key": "email-hack",
      "title": {
        "en": "Email hack",
        "ru": "Лайфхак почты",
        "be": "Лайфхак пошты"
      },
      "prompt": {
        "en": "Show an email hack that saves replies and time.",
        "ru": "Покажи лайфхак почты, который экономит ответы и время.",
        "be": "Пакажы лайфхак пошты, які эканоміць адказы і час."
      }
    },
    {
      "key": "pack-hack",
      "title": {
        "en": "Packing hack",
        "ru": "Лайфхак сборов",
        "be": "Лайфхак збораў"
      },
      "prompt": {
        "en": "Give a packing hack with a simple order.",
        "ru": "Дай лайфхак сборов с простым порядком.",
        "be": "Дай лайфхак збораў з простым парадкам."
      }
    },
    {
      "key": "learn-hack",
      "title": {
        "en": "Learning hack",
        "ru": "Лайфхак учёбы",
        "be": "Лайфхак вучобы"
      },
      "prompt": {
        "en": "Share a learning hack that sticks after one try.",
        "ru": "Поделись лайфхаком учёбы, который остаётся после одной попытки.",
        "be": "Падзяліся лайфхакам вучобы, які застаецца пасля адной спробы."
      }
    },
    {
      "key": "fix-hack",
      "title": {
        "en": "Quick fix",
        "ru": "Быстрый фикс",
        "be": "Хуткі фікс"
      },
      "prompt": {
        "en": "Show a quick fix for a common everyday snag.",
        "ru": "Покажи быстрый фикс частой бытовой загвоздки.",
        "be": "Пакажы хуткі фікс частай бытавой загваздкі."
      }
    },
    {
      "key": "save-hack",
      "title": {
        "en": "Save this hack",
        "ru": "Сохрани лайфхак",
        "be": "Захавай лайфхак"
      },
      "prompt": {
        "en": "End with a recap of hacks worth saving.",
        "ru": "Закончи итогами лайфхаков, которые стоит сохранить.",
        "be": "Скончы вынікамі лайфхакаў, якія варта захаваць."
      }
    }
  ],
  "mini_lessons": [
    {
      "key": "one-skill",
      "title": {
        "en": "One skill",
        "ru": "Один навык",
        "be": "Адзін навык"
      },
      "prompt": {
        "en": "Teach one skill in a short lesson with a practice step.",
        "ru": "Научи одному навыку коротким уроком с шагом практики.",
        "be": "Навучы аднаму навыку кароткім урокам з крокам практыкі."
      }
    },
    {
      "key": "term-lesson",
      "title": {
        "en": "One term",
        "ru": "Один термин",
        "be": "Адзін тэрмін"
      },
      "prompt": {
        "en": "Explain one term, then show it in a real example.",
        "ru": "Объясни один термин и покажи его на живом примере.",
        "be": "Растлумач адзін тэрмін і пакажы яго на жывым прыкладзе."
      }
    },
    {
      "key": "mistake-lesson",
      "title": {
        "en": "Lesson from a miss",
        "ru": "Урок из ошибки",
        "be": "Урок з памылкі"
      },
      "prompt": {
        "en": "Turn a common miss into a mini lesson.",
        "ru": "Преврати частую ошибку в мини-урок.",
        "be": "Ператвары частую памылку ў міні-ўрок."
      }
    },
    {
      "key": "first-principle",
      "title": {
        "en": "First principle",
        "ru": "Первый принцип",
        "be": "Першы прынцып"
      },
      "prompt": {
        "en": "Teach the first principle before any tactics.",
        "ru": "Научи первому принципу до любых тактик.",
        "be": "Навучы першаму прынцыпу да любых тактык."
      }
    },
    {
      "key": "demo-lesson",
      "title": {
        "en": "Show then tell",
        "ru": "Сначала показ",
        "be": "Спачатку паказ"
      },
      "prompt": {
        "en": "Show the result first, then the lesson behind it.",
        "ru": "Сначала покажи результат, потом урок за ним.",
        "be": "Спачатку пакажы вынік, потым урок за ім."
      }
    },
    {
      "key": "practice-drill",
      "title": {
        "en": "Practice drill",
        "ru": "Упражнение",
        "be": "Практыкаванне"
      },
      "prompt": {
        "en": "Give a mini drill the reader can do after the last slide.",
        "ru": "Дай мини-упражнение, которое можно сделать после последнего слайда.",
        "be": "Дай міні-практыкаванне, якое можна зрабіць пасля апошняга слайда."
      }
    },
    {
      "key": "compare-lesson",
      "title": {
        "en": "Compare lesson",
        "ru": "Урок сравнения",
        "be": "Урок параўнання"
      },
      "prompt": {
        "en": "Teach by comparing a weak and a strong version.",
        "ru": "Научи через сравнение слабой и сильной версии.",
        "be": "Навучы праз параўнанне слабай і моцнай версіі."
      }
    },
    {
      "key": "rule-lesson",
      "title": {
        "en": "One rule",
        "ru": "Одно правило",
        "be": "Адно правіла"
      },
      "prompt": {
        "en": "Teach one rule and when to break it.",
        "ru": "Научи одному правилу и когда его нарушать.",
        "be": "Навучы аднаму правілу і калі яго парушаць."
      }
    },
    {
      "key": "story-lesson",
      "title": {
        "en": "Story lesson",
        "ru": "Урок-история",
        "be": "Урок-гісторыя"
      },
      "prompt": {
        "en": "Wrap the lesson in a short story with a takeaway.",
        "ru": "Заверни урок в короткую историю с выводом.",
        "be": "Загарні ўрок у кароткую гісторыю з высновай."
      }
    },
    {
      "key": "tool-lesson",
      "title": {
        "en": "Tool lesson",
        "ru": "Урок инструмента",
        "be": "Урок інструмента"
      },
      "prompt": {
        "en": "Teach one tool action a beginner can repeat.",
        "ru": "Научи одному действию в инструменте, которое новичок повторит.",
        "be": "Навучы аднаму дзеянню ў інструменце, якое пачатковец паўторыць."
      }
    },
    {
      "key": "feedback-lesson",
      "title": {
        "en": "Feedback lesson",
        "ru": "Урок обратной связи",
        "be": "Урок зваротнай сувязі"
      },
      "prompt": {
        "en": "Show how to give or use feedback in a mini lesson.",
        "ru": "Покажи, как давать или использовать обратную связь в мини-уроке.",
        "be": "Пакажы, як даваць або выкарыстоўваць зваротную сувязь у міні-ўроку."
      }
    },
    {
      "key": "review-lesson",
      "title": {
        "en": "Review lesson",
        "ru": "Урок разбора",
        "be": "Урок разбору"
      },
      "prompt": {
        "en": "Review a small piece of work and extract the lesson.",
        "ru": "Разбери небольшой фрагмент работы и достань урок.",
        "be": "Разбяры невялікі фрагмент працы і дастань урок."
      }
    },
    {
      "key": "habit-lesson",
      "title": {
        "en": "Habit lesson",
        "ru": "Урок привычки",
        "be": "Урок звычкі"
      },
      "prompt": {
        "en": "Teach a tiny habit that supports the skill.",
        "ru": "Научи крошечной привычке, которая поддерживает навык.",
        "be": "Навучы малюсенькай звычцы, якая падтрымлівае навык."
      }
    },
    {
      "key": "quiz-lesson",
      "title": {
        "en": "Check yourself",
        "ru": "Проверь себя",
        "be": "Правер сябе"
      },
      "prompt": {
        "en": "End the lesson with a one-question self check.",
        "ru": "Закончи урок самопроверкой из одного вопроса.",
        "be": "Скончы ўрок самаправеркай з аднаго пытання."
      }
    },
    {
      "key": "next-lesson",
      "title": {
        "en": "Next lesson",
        "ru": "Следующий урок",
        "be": "Наступны ўрок"
      },
      "prompt": {
        "en": "Close with the next lesson the reader should take.",
        "ru": "Закончи следующим уроком, который стоит пройти.",
        "be": "Скончы наступным урокам, які варта прайсці."
      }
    }
  ],
  "objection": [
    {
      "key": "too-expensive",
      "title": {
        "en": "Too expensive",
        "ru": "Слишком дорого",
        "be": "Занадта дорага"
      },
      "prompt": {
        "en": "Answer the price objection with value, proof, and a next step.",
        "ru": "Ответь на возражение о цене ценностью, доказательством и следующим шагом.",
        "be": "Адкажы на пярэчанне пра цану каштоўнасцю, доказам і наступным крокам."
      }
    },
    {
      "key": "no-time",
      "title": {
        "en": "No time",
        "ru": "Нет времени",
        "be": "Няма часу"
      },
      "prompt": {
        "en": "Handle the time objection with a smaller first step.",
        "ru": "Закрой возражение «нет времени» меньшим первым шагом.",
        "be": "Закрый пярэчанне «няма часу» меншым першым крокам."
      }
    },
    {
      "key": "not-now",
      "title": {
        "en": "Not now",
        "ru": "Не сейчас",
        "be": "Не зараз"
      },
      "prompt": {
        "en": "Answer “not now” with the cost of waiting and an easy start.",
        "ru": "Ответь на «не сейчас» ценой ожидания и лёгким стартом.",
        "be": "Адкажы на «не зараз» коштам чакання і лёгкім стартам."
      }
    },
    {
      "key": "tried-before",
      "title": {
        "en": "Tried before",
        "ru": "Уже пробовал",
        "be": "Ужо спрабаваў"
      },
      "prompt": {
        "en": "Handle “I tried before” with what will be different this time.",
        "ru": "Закрой «уже пробовал» тем, что будет иначе в этот раз.",
        "be": "Закрый «ужо спрабаваў» тым, што будзе інакш гэтым разам."
      }
    },
    {
      "key": "need-think",
      "title": {
        "en": "Need to think",
        "ru": "Надо подумать",
        "be": "Трэба падумаць"
      },
      "prompt": {
        "en": "Answer “I need to think” with the real question underneath.",
        "ru": "Ответь на «надо подумать» настоящим вопросом под ним.",
        "be": "Адкажы на «трэба падумаць» сапраўдным пытаннем пад ім."
      }
    },
    {
      "key": "ask-partner",
      "title": {
        "en": "Ask someone",
        "ru": "Надо спросить",
        "be": "Трэба спытаць"
      },
      "prompt": {
        "en": "Handle “I need to ask” with a shareable recap.",
        "ru": "Закрой «надо спросить» короткой сводкой, которой можно поделиться.",
        "be": "Закрый «трэба спытаць» кароткай зводкай, якой можна падзяліцца."
      }
    },
    {
      "key": "not-for-me",
      "title": {
        "en": "Not for me",
        "ru": "Это не для меня",
        "be": "Гэта не для мяне"
      },
      "prompt": {
        "en": "Answer “not for me” by clarifying fit without pressure.",
        "ru": "Ответь на «не для меня», уточнив соответствие без давления.",
        "be": "Адкажы на «не для мяне», удакладніўшы адпаведнасць без ціску."
      }
    },
    {
      "key": "diy-objection",
      "title": {
        "en": "I can do it myself",
        "ru": "Сделаю сам",
        "be": "Зраблю сам"
      },
      "prompt": {
        "en": "Handle the DIY objection with time, risk, and outcome.",
        "ru": "Закрой «сделаю сам» временем, риском и результатом.",
        "be": "Закрый «зраблю сам» часам, рызыкай і вынікам."
      }
    },
    {
      "key": "trust-gap",
      "title": {
        "en": "I don't trust this",
        "ru": "Не доверяю",
        "be": "Не давяраю"
      },
      "prompt": {
        "en": "Answer a trust objection with proof and a small trial.",
        "ru": "Ответь на недоверие доказательством и маленькой пробой.",
        "be": "Адкажы на недавер доказам і маленькай пробай."
      }
    },
    {
      "key": "too-complex",
      "title": {
        "en": "Too complex",
        "ru": "Слишком сложно",
        "be": "Занадта складана"
      },
      "prompt": {
        "en": "Handle complexity with a simpler path and first win.",
        "ru": "Закрой сложность более простым путём и первой победой.",
        "be": "Закрый складанасць прасцейшым шляхам і першай перамогай."
      }
    },
    {
      "key": "bad-timing",
      "title": {
        "en": "Bad timing",
        "ru": "Не то время",
        "be": "Не той час"
      },
      "prompt": {
        "en": "Answer timing objections with a staged start.",
        "ru": "Ответь на возражение о времени поэтапным стартом.",
        "be": "Адкажы на пярэчанне пра час паэтапным стартам."
      }
    },
    {
      "key": "competitor",
      "title": {
        "en": "We use another",
        "ru": "У нас другое",
        "be": "У нас іншае"
      },
      "prompt": {
        "en": "Handle “we already use X” without attacking the alternative.",
        "ru": "Закрой «у нас уже другое» без атаки на альтернативу.",
        "be": "Закрый «у нас ужо іншае» без атакі на альтэрнатыву."
      }
    },
    {
      "key": "risk-objection",
      "title": {
        "en": "Too risky",
        "ru": "Слишком рискованно",
        "be": "Занадта рызыкоўна"
      },
      "prompt": {
        "en": "Answer risk with safeguards and a reversible first step.",
        "ru": "Ответь на риск страховкой и обратимым первым шагом.",
        "be": "Адкажы на рызыку страхоўкай і зваротным першым крокам."
      }
    },
    {
      "key": "silent-no",
      "title": {
        "en": "Silent no",
        "ru": "Молчаливое нет",
        "be": "Маўклівае не"
      },
      "prompt": {
        "en": "Read a silent objection and answer it calmly.",
        "ru": "Прочитай молчаливое возражение и спокойно ответь.",
        "be": "Прачытай маўклівае пярэчанне і спакойна адкажы."
      }
    },
    {
      "key": "close-objection",
      "title": {
        "en": "Close the loop",
        "ru": "Закрыть круг",
        "be": "Закрыць кола"
      },
      "prompt": {
        "en": "End with the last objection and a clear invitation.",
        "ru": "Закончи последним возражением и понятным приглашением.",
        "be": "Скончы апошнім пярэчаннем і зразумелым запрашэннем."
      }
    }
  ],
  "vibe": [
    {
      "key": "honest-note",
      "title": {
        "en": "Honest note",
        "ru": "Честная заметка",
        "be": "Шчырая нататка"
      },
      "prompt": {
        "en": "Write an honest social-style note with a soft serif headline.",
        "ru": "Напиши честную заметку в духе соцсетей с мягким serif-заголовком.",
        "be": "Напішы шчырую нататку ў духу сацсетак з мяккім serif-загалоўкам."
      }
    },
    {
      "key": "day-in",
      "title": {
        "en": "Day in",
        "ru": "Один день",
        "be": "Адзін дзень"
      },
      "prompt": {
        "en": "Tell a day-in-the-life vibe with small true details.",
        "ru": "Расскажи вайб одного дня с маленькими правдивыми деталями.",
        "be": "Раскажы вайб аднаго дня з маленькімі праўдзівымі дэталямі."
      }
    },
    {
      "key": "mood-check",
      "title": {
        "en": "Mood check",
        "ru": "Проверка настроения",
        "be": "Праверка настрою"
      },
      "prompt": {
        "en": "Do a mood check: what felt heavy, what felt light.",
        "ru": "Сделай проверку настроения: что было тяжёлым, что лёгким.",
        "be": "Зрабі праверку настрою: што было цяжкім, што лёгкім."
      }
    },
    {
      "key": "saved-thought",
      "title": {
        "en": "Saved thought",
        "ru": "Сохранённая мысль",
        "be": "Захаваная думка"
      },
      "prompt": {
        "en": "Share a thought worth saving, like a close friend's note.",
        "ru": "Поделись мыслью, которую хочется сохранить, как заметка близкого друга.",
        "be": "Падзяліся думкай, якую хочацца захаваць, як нататка блізкага сябра."
      }
    },
    {
      "key": "tiny-win",
      "title": {
        "en": "Tiny win",
        "ru": "Маленькая победа",
        "be": "Маленькая перамога"
      },
      "prompt": {
        "en": "Celebrate a tiny win without performance.",
        "ru": "Отметь маленькую победу без показухи.",
        "be": "Адзнач маленькую перамогу без паказухі."
      }
    },
    {
      "key": "soft-no",
      "title": {
        "en": "Soft no",
        "ru": "Мягкое нет",
        "be": "Мяккае не"
      },
      "prompt": {
        "en": "Write a soft no and why it felt necessary.",
        "ru": "Напиши мягкое нет и почему оно было нужно.",
        "be": "Напішы мяккае не і чаму яно было патрэбна."
      }
    },
    {
      "key": "playlist-mood",
      "title": {
        "en": "Playlist mood",
        "ru": "Настроение плейлиста",
        "be": "Настрой плэйліста"
      },
      "prompt": {
        "en": "Match the topic to a playlist mood and a few lines.",
        "ru": "Свяжи тему с настроением плейлиста и несколькими строками.",
        "be": "Звяжы тэму з настроем плэйліста і некалькімі радкамі."
      }
    },
    {
      "key": "late-night",
      "title": {
        "en": "Late night",
        "ru": "Поздний вечер",
        "be": "Позні вечар"
      },
      "prompt": {
        "en": "Write a late-night vibe with honest, quiet copy.",
        "ru": "Напиши вайб позднего вечера с честным тихим текстом.",
        "be": "Напішы вайб позняга вечара са шчырым ціхім тэкстам."
      }
    },
    {
      "key": "friend-text",
      "title": {
        "en": "Friend text",
        "ru": "Сообщение другу",
        "be": "Паведамленне сябру"
      },
      "prompt": {
        "en": "Make the carousel feel like a text to a friend.",
        "ru": "Сделай карусель похожей на сообщение другу.",
        "be": "Зрабі карусель падобнай на паведамленне сябру."
      }
    },
    {
      "key": "reset-sunday",
      "title": {
        "en": "Sunday reset",
        "ru": "Воскресный сброс",
        "be": "Нядзельны скід"
      },
      "prompt": {
        "en": "Share a Sunday reset vibe with gentle next steps.",
        "ru": "Поделись вайбом воскресного сброса с мягкими шагами.",
        "be": "Падзяліся вайбам нядзельнага скіду з мяккімі крокамі."
      }
    },
    {
      "key": "city-walk",
      "title": {
        "en": "City walk",
        "ru": "Прогулка по городу",
        "be": "Прагулка па горадзе"
      },
      "prompt": {
        "en": "Tell a city-walk vibe with one observation per slide.",
        "ru": "Расскажи вайб прогулки: одно наблюдение на слайд.",
        "be": "Раскажы вайб прагулкі: адно назіранне на слайд."
      }
    },
    {
      "key": "work-feel",
      "title": {
        "en": "How work felt",
        "ru": "Как ощущалась работа",
        "be": "Як адчувалася праца"
      },
      "prompt": {
        "en": "Describe how the work felt, not only what got done.",
        "ru": "Опиши, как ощущалась работа, а не только что сделано.",
        "be": "Апішы, як адчувалася праца, а не толькі што зроблена."
      }
    },
    {
      "key": "small-joy",
      "title": {
        "en": "Small joy",
        "ru": "Маленькая радость",
        "be": "Маленькая радасць"
      },
      "prompt": {
        "en": "Collect small joys around the topic.",
        "ru": "Собери маленькие радости вокруг темы.",
        "be": "Збяры маленькія радасці вакол тэмы."
      }
    },
    {
      "key": "borderline-day",
      "title": {
        "en": "In-between day",
        "ru": "Промежуточный день",
        "be": "Прамежкавы дзень"
      },
      "prompt": {
        "en": "Write about an in-between day with warmth and honesty.",
        "ru": "Напиши о промежуточном дне с теплом и честностью.",
        "be": "Напішы пра прамежкавы дзень з цеплынёй і шчырасцю."
      }
    },
    {
      "key": "keep-vibe",
      "title": {
        "en": "Keep this vibe",
        "ru": "Оставь этот вайб",
        "be": "Пакінь гэты вайб"
      },
      "prompt": {
        "en": "Close with a line that keeps the vibe and invites a save.",
        "ru": "Закончи строкой, которая сохраняет вайб и зовёт сохранить.",
        "be": "Скончы радком, які захоўвае вайб і кліча захаваць."
      }
    }
  ]
};
