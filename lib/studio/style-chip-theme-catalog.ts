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
      "key": "threads-quiet",
      "title": {
        "en": "Quiet Threads",
        "ru": "Тихий Threads",
        "be": "Ціхі Threads"
      },
      "prompt": {
        "en": "Make an aesthetic 2026 Threads carousel: quiet type, one product still, and a line about craft after AI drafts.",
        "ru": "Собери эстетичную карусель для Threads 2026: тихий шрифт, один предметный кадр и строка про ремесло после AI-черновиков.",
        "be": "Збяры эстэтычную карусель для Threads 2026: ціхі шрыфт, адзін прадметны кадр і радок пра рамяство пасля AI-чарнавікоў."
      }
    },
    {
      "key": "studio-2027",
      "title": {
        "en": "Studio 2027",
        "ru": "Студия 2027",
        "be": "Студыя 2027"
      },
      "prompt": {
        "en": "Show a 2027 design studio mood: agents in the background, human taste in the foreground, almost no copy.",
        "ru": "Покажи настроение дизайн-студии 2027: агенты на фоне, человеческий вкус на первом плане, почти без текста.",
        "be": "Пакажы настрой дызайн-студыі 2027: агенты на фоне, чалавечы густ на першым плане, амаль без тэксту."
      }
    },
    {
      "key": "brand-after-ai",
      "title": {
        "en": "Brand after AI",
        "ru": "Бренд после ИИ",
        "be": "Брэнд пасля ШІ"
      },
      "prompt": {
        "en": "Aesthetic brand story: how a business looks when AI writes drafts and a person still chooses the frame.",
        "ru": "Эстетичная история бренда: как выглядит бизнес, когда ИИ пишет черновики, а кадр всё ещё выбирает человек.",
        "be": "Эстэтычная гісторыя брэнда: як выглядае бізнес, калі ШІ піша чарнавікі, а кадр усё яшчэ выбірае чалавек."
      }
    },
    {
      "key": "night-ops",
      "title": {
        "en": "Night ops",
        "ru": "Ночная смена",
        "be": "Начная змена"
      },
      "prompt": {
        "en": "Night-city aesthetic for an IT founder: laptop glow, one honest caption about shipping in 2026.",
        "ru": "Ночная городская эстетика IT-фаундера: свечение ноутбука и одна честная подпись про релизы 2026.",
        "be": "Начная гарадская эстэтыка IT-фаўндэра: ззянне ноўтбука і адна шчырая подпіс пра рэлізы 2026."
      }
    },
    {
      "key": "marketing-still",
      "title": {
        "en": "Marketing still",
        "ru": "Маркетинг-кадр",
        "be": "Маркетынг-кадр"
      },
      "prompt": {
        "en": "Turn a 2026 marketing idea into a still-life carousel with generous space and one saved-worthy line.",
        "ru": "Преврати маркетинговую идею 2026 в карусель-натюрморт с воздухом и одной строкой, которую хочется сохранить.",
        "be": "Ператвары маркетынгавую ідэю 2026 у карусель-нацюрморт з паветрам і адным радком, які хочацца захаваць."
      }
    },
    {
      "key": "frontend-desk",
      "title": {
        "en": "Frontend desk",
        "ru": "Стол фронтендера",
        "be": "Стол франтэндэра"
      },
      "prompt": {
        "en": "Aesthetic desk of a frontend engineer in 2027: tools, paper notes, and a quiet question about taste vs generation.",
        "ru": "Эстетичный стол фронтендера 2027: инструменты, бумажные заметки и тихий вопрос про вкус против генерации.",
        "be": "Эстэтычны стол франтэндэра 2027: інструменты, папяровыя нататкі і ціхае пытанне пра густ супраць генерацыі."
      }
    },
    {
      "key": "threads-light",
      "title": {
        "en": "Threads light",
        "ru": "Свет Threads",
        "be": "Святло Threads"
      },
      "prompt": {
        "en": "Use window light and a Threads screenshot crop as a visual essay about attention in 2026.",
        "ru": "Используй свет из окна и кроп скрина Threads как визуальное эссе про внимание в 2026.",
        "be": "Выкарыстай святло з акна і кроп скрына Threads як візуальнае эсэ пра ўвагу ў 2026."
      }
    },
    {
      "key": "business-pause",
      "title": {
        "en": "Business pause",
        "ru": "Пауза бизнеса",
        "be": "Паўза бізнесу"
      },
      "prompt": {
        "en": "A calm business carousel: one decision, one texture, one line about slowing down before an AI rollout.",
        "ru": "Спокойная бизнес-карусель: одно решение, одна фактура, одна строка про паузу перед AI-rollout.",
        "be": "Спакойная бізнес-карусель: адно рашэнне, адна фактура, адзін радок пра паўзу перад AI-rollout."
      }
    }
  ],
  "base": [
    {
      "key": "ai-frontend-2027",
      "title": {
        "en": "AI vs frontend",
        "ru": "ИИ и фронтенд",
        "be": "ШІ і франтэнд"
      },
      "prompt": {
        "en": "Explain whether AI will replace frontend developers in 2026–2027, one idea per slide, plain language.",
        "ru": "Объясни, заменит ли ИИ фронтендеров в 2026–2027, одна мысль на слайд, простым языком.",
        "be": "Растлумач, ці заменіць ШІ франтэндэраў у 2026–2027, адна думка на слайд, простай мовай."
      }
    },
    {
      "key": "threads-now",
      "title": {
        "en": "Threads now",
        "ru": "Threads сейчас",
        "be": "Threads зараз"
      },
      "prompt": {
        "en": "Explain what Threads rewards in 2026 and what a small brand should post this week.",
        "ru": "Объясни, что Threads ценит в 2026 и что маленькому бренду постить на этой неделе.",
        "be": "Растлумач, што Threads цэніць у 2026 і што маленькаму брэнду посціць на гэтым тыдні."
      }
    },
    {
      "key": "marketing-2026",
      "title": {
        "en": "Marketing 2026",
        "ru": "Маркетинг 2026",
        "be": "Маркетынг 2026"
      },
      "prompt": {
        "en": "Why marketing in 2026 is a conversation system, not a content calendar. One change per slide.",
        "ru": "Почему маркетинг в 2026 — это система разговоров, а не контент-календарь. Одно изменение на слайд.",
        "be": "Чаму маркетынг у 2026 — гэта сістэма размоў, а не кантэнт-каляндар. Адна змена на слайд."
      }
    },
    {
      "key": "business-ai",
      "title": {
        "en": "Business and AI",
        "ru": "Бизнес и ИИ",
        "be": "Бізнес і ШІ"
      },
      "prompt": {
        "en": "Show where AI cuts cost in a small business in 2027 and where it creates new risk.",
        "ru": "Покажи, где ИИ режет расходы малого бизнеса в 2027 и где создаёт новый риск.",
        "be": "Пакажы, дзе ШІ рэжа выдаткі малога бізнесу ў 2027 і дзе стварае новую рызыку."
      }
    },
    {
      "key": "it-hiring",
      "title": {
        "en": "IT hiring",
        "ru": "IT-найм",
        "be": "IT-найм"
      },
      "prompt": {
        "en": "Explain IT hiring in 2026: what portfolios still prove and how teams screen AI-native work.",
        "ru": "Объясни IT-найм в 2026: что портфолио всё ещё доказывает и как команды проверяют AI-native работу.",
        "be": "Растлумач IT-найм у 2026: што партфоліа ўсё яшчэ даказвае і як каманды правяраюць AI-native працу."
      }
    },
    {
      "key": "agents-ops",
      "title": {
        "en": "Agents at work",
        "ru": "Агенты в работе",
        "be": "Агенты ў працы"
      },
      "prompt": {
        "en": "Explain AI agents for operators: what they can own, what a human must still approve.",
        "ru": "Объясни AI-агентов для операционки: что они могут вести сами и что человек всё ещё должен утверждать.",
        "be": "Растлумач AI-агентаў для аперацыйкі: што яны могуць весці самі і што чалавек усё яшчэ павінен зацвярджаць."
      }
    },
    {
      "key": "product-taste",
      "title": {
        "en": "Product taste",
        "ru": "Вкус продукта",
        "be": "Густ прадукту"
      },
      "prompt": {
        "en": "Explain why product taste still matters when models can generate UI in seconds.",
        "ru": "Объясни, почему вкус продукта всё ещё важен, когда модели собирают UI за секунды.",
        "be": "Растлумач, чаму густ прадукту ўсё яшчэ важны, калі мадэлі збіраюць UI за секунды."
      }
    },
    {
      "key": "founder-monday",
      "title": {
        "en": "Founder Monday",
        "ru": "Понедельник фаундера",
        "be": "Панядзелак фаўндэра"
      },
      "prompt": {
        "en": "A Monday briefing for founders: three numbers, one Threads post, one decision about AI spend.",
        "ru": "Понедельничный брифинг фаундера: три цифры, один пост в Threads, одно решение про расходы на ИИ.",
        "be": "Панядзелкавы брыфінг фаўндэра: тры лічбы, адзін пост у Threads, адно рашэнне пра выдаткі на ШІ."
      }
    }
  ],
  "cheatsheet": [
    {
      "key": "threads-sheet",
      "title": {
        "en": "Threads sheet",
        "ru": "Шпаргалка Threads",
        "be": "Шпаргалка Threads"
      },
      "prompt": {
        "en": "Cheat sheet: Threads hooks, slide order, and reply CTAs that still work in 2026.",
        "ru": "Шпаргалка: хуки Threads, порядок слайдов и CTA в ответах, которые ещё работают в 2026.",
        "be": "Шпаргалка: хукі Threads, парадак слайдаў і CTA у адказах, якія яшчэ працуюць у 2026."
      }
    },
    {
      "key": "frontend-2027",
      "title": {
        "en": "Frontend 2027",
        "ru": "Фронтенд 2027",
        "be": "Франтэнд 2027"
      },
      "prompt": {
        "en": "Cheat sheet for frontend developers in 2027: skills models cover, skills that stay human.",
        "ru": "Шпаргалка фронтендеру на 2027: навыки, которые закрывают модели, и навыки, которые остаются человеку.",
        "be": "Шпаргалка франтэндэру на 2027: навыкі, якія закрываюць мадэлі, і навыкі, якія застаюцца чалавеку."
      }
    },
    {
      "key": "marketing-metrics",
      "title": {
        "en": "Marketing metrics",
        "ru": "Метрики маркетинга",
        "be": "Метрыкі маркетынгу"
      },
      "prompt": {
        "en": "Cheat sheet of 2026 marketing metrics: replies, saves, assisted pipeline, not vanity reach.",
        "ru": "Шпаргалка маркетинговых метрик 2026: ответы, сохранения, вклад в воронку, а не тщеславный охват.",
        "be": "Шпаргалка маркетынгавых метрык 2026: адказы, захаванні, уклад у варонку, а не пыхлівы ахоп."
      }
    },
    {
      "key": "ai-eval",
      "title": {
        "en": "AI evals",
        "ru": "AI evals",
        "be": "AI evals"
      },
      "prompt": {
        "en": "Cheat sheet: how a product team evaluates an AI feature before launch.",
        "ru": "Шпаргалка: как продуктовая команда проверяет AI-фичу до запуска.",
        "be": "Шпаргалка: як прадуктовая каманда правярае AI-фічу да запуску."
      }
    },
    {
      "key": "sales-b2b",
      "title": {
        "en": "B2B sales",
        "ru": "B2B-продажи",
        "be": "B2B-продажы"
      },
      "prompt": {
        "en": "Cheat sheet for B2B sales in 2026: discovery, proof, AI objections, next step.",
        "ru": "Шпаргалка B2B-продаж в 2026: discovery, доказательства, возражения про ИИ, следующий шаг.",
        "be": "Шпаргалка B2B-продажаў у 2026: discovery, доказы, пярэчанні пра ШІ, наступны крок."
      }
    },
    {
      "key": "prompt-ops",
      "title": {
        "en": "Prompt ops",
        "ru": "Промпт-операционка",
        "be": "Промпт-аперацыйка"
      },
      "prompt": {
        "en": "Cheat sheet: a weekly prompt system for a marketing team that posts on Threads.",
        "ru": "Шпаргалка: недельная система промптов для маркетинговой команды, которая постит в Threads.",
        "be": "Шпаргалка: тыднёвая сістэма промптаў для маркетынгавай каманды, якая посціць у Threads."
      }
    },
    {
      "key": "it-stack",
      "title": {
        "en": "IT stack",
        "ru": "IT-стек",
        "be": "IT-стэк"
      },
      "prompt": {
        "en": "Cheat sheet of an IT stack worth learning in 2027: agents, evals, design systems, observability.",
        "ru": "Шпаргалка IT-стека, который стоит учить в 2027: агенты, evals, дизайн-системы, observability.",
        "be": "Шпаргалка IT-стэка, які варта вучыць у 2027: агенты, evals, дызайн-сістэмы, observability."
      }
    },
    {
      "key": "founder-kit",
      "title": {
        "en": "Founder kit",
        "ru": "Набор фаундера",
        "be": "Набор фаўндэра"
      },
      "prompt": {
        "en": "Cheat sheet: what a founder should automate in 2026 and what must stay handwritten.",
        "ru": "Шпаргалка: что фаундеру автоматизировать в 2026 и что должно остаться handwritten.",
        "be": "Шпаргалка: што фаўндэру аўтаматызаваць у 2026 і што павінна застацца handwritten."
      }
    }
  ],
  "checklist": [
    {
      "key": "ship-ai",
      "title": {
        "en": "Ship AI",
        "ru": "Релиз AI",
        "be": "Рэліз AI"
      },
      "prompt": {
        "en": "Checklist before shipping an AI feature: data, fallback, cost, evals, human review.",
        "ru": "Чеклист перед релизом AI-фичи: данные, запасной сценарий, цена, evals, ручная проверка.",
        "be": "Чэкліст перад рэлізам AI-фічы: даныя, запасны сцэнарый, кошт, evals, ручная праверка."
      }
    },
    {
      "key": "threads-week",
      "title": {
        "en": "Threads week",
        "ru": "Неделя Threads",
        "be": "Тыдзень Threads"
      },
      "prompt": {
        "en": "Weekly Threads checklist for a brand: hook, carousel, reply block, save-worthy last slide.",
        "ru": "Недельный чеклист Threads для бренда: хук, карусель, блок ответов, последний слайд под сохранение.",
        "be": "Тыднёвы чэкліст Threads для брэнда: хук, карусель, блок адказаў, апошні слайд пад захаванне."
      }
    },
    {
      "key": "frontend-review",
      "title": {
        "en": "Frontend review",
        "ru": "Ревью фронтенда",
        "be": "Рэв’ю франтэнда"
      },
      "prompt": {
        "en": "Checklist for reviewing AI-generated UI: accessibility, empty states, tokens, real copy.",
        "ru": "Чеклист ревью AI-сгенерированного UI: доступность, пустые состояния, токены, живой текст.",
        "be": "Чэкліст рэв’ю AI-згенераванага UI: даступнасць, пустыя станы, токены, жывы тэкст."
      }
    },
    {
      "key": "launch-offer",
      "title": {
        "en": "Launch offer",
        "ru": "Запуск оффера",
        "be": "Запуск офера"
      },
      "prompt": {
        "en": "Launch checklist for a 2026 offer: audience, proof, deadline, Threads posts, follow-up.",
        "ru": "Чеклист запуска оффера 2026: аудитория, доказательства, дедлайн, посты в Threads, follow-up.",
        "be": "Чэкліст запуску офера 2026: аўдыторыя, доказы, дэдлайн, пасты ў Threads, follow-up."
      }
    },
    {
      "key": "hire-it",
      "title": {
        "en": "Hire IT",
        "ru": "Найм в IT",
        "be": "Найм у IT"
      },
      "prompt": {
        "en": "Hiring checklist for IT in 2026: portfolio, live review, AI-tool fluency, product judgment.",
        "ru": "Чеклист найма в IT в 2026: портфолио, живое ревью, уверенность в AI-инструментах, продуктовое суждение.",
        "be": "Чэкліст найму ў IT у 2026: партфоліа, жывое рэв’ю, упэўненасць у AI-інструментах, прадуктовае суджэнне."
      }
    },
    {
      "key": "marketing-audit",
      "title": {
        "en": "Marketing audit",
        "ru": "Аудит маркетинга",
        "be": "Аўдыт маркетынгу"
      },
      "prompt": {
        "en": "Checklist: does your 2026 marketing still sound like a 2023 content calendar?",
        "ru": "Чеклист: звучит ли ваш маркетинг 2026 всё ещё как контент-календарь 2023?",
        "be": "Чэкліст: ці гучыць ваш маркетынг 2026 усё яшчэ як кантэнт-каляндар 2023?"
      }
    },
    {
      "key": "ops-agents",
      "title": {
        "en": "Agent ops",
        "ru": "Операционка агентов",
        "be": "Аперацыйка агентаў"
      },
      "prompt": {
        "en": "Checklist for putting agents into business ops: owners, logs, kill switch, weekly review.",
        "ru": "Чеклист внедрения агентов в бизнес: владельцы, логи, аварийный стоп, еженедельный разбор.",
        "be": "Чэкліст укаранення агентаў у бізнес: уладальнікі, логі, аварыйны стоп, штотыднёвы разбор."
      }
    },
    {
      "key": "brand-voice",
      "title": {
        "en": "Brand voice",
        "ru": "Голос бренда",
        "be": "Голас брэнда"
      },
      "prompt": {
        "en": "Checklist so AI drafts still sound like your brand on Threads in 2027.",
        "ru": "Чеклист, чтобы AI-черновики в 2027 всё ещё звучали как ваш бренд в Threads.",
        "be": "Чэкліст, каб AI-чарнавікі ў 2027 усё яшчэ гучалі як ваш брэнд у Threads."
      }
    }
  ],
  "faq": [
    {
      "key": "replace-frontend",
      "title": {
        "en": "Replace frontend?",
        "ru": "Заменит фронтенд?",
        "be": "Заменіць франтэнд?"
      },
      "prompt": {
        "en": "FAQ: will AI replace frontend developers by 2027? Answer the scared questions plainly.",
        "ru": "FAQ: заменит ли ИИ фронтендеров к 2027? Ответь на тревожные вопросы простым языком.",
        "be": "FAQ: ці заменіць ШІ франтэндэраў да 2027? Адкажы на трывожныя пытанні простай мовай."
      }
    },
    {
      "key": "threads-faq",
      "title": {
        "en": "Threads FAQ",
        "ru": "FAQ Threads",
        "be": "FAQ Threads"
      },
      "prompt": {
        "en": "FAQ for brands on Threads in 2026: reach, replies, carousels, and what not to automate.",
        "ru": "FAQ для брендов в Threads 2026: охват, ответы, карусели и что не стоит автоматизировать.",
        "be": "FAQ для брэндаў у Threads 2026: ахоп, адказы, каруселі і што не варта аўтаматызаваць."
      }
    },
    {
      "key": "marketing-faq",
      "title": {
        "en": "Marketing FAQ",
        "ru": "FAQ маркетинга",
        "be": "FAQ маркетынгу"
      },
      "prompt": {
        "en": "FAQ: will AI replace marketers in 2026, or only the repetitive parts of the job?",
        "ru": "FAQ: заменит ли ИИ маркетологов в 2026 или только повторяющуюся часть работы?",
        "be": "FAQ: ці заменіць ШІ маркетолагаў у 2026 ці толькі паўтаральную частку працы?"
      }
    },
    {
      "key": "business-faq",
      "title": {
        "en": "Business FAQ",
        "ru": "FAQ бизнеса",
        "be": "FAQ бізнесу"
      },
      "prompt": {
        "en": "FAQ for small business owners: where to start with AI in 2027 without buying a circus of tools.",
        "ru": "FAQ для малого бизнеса: с чего начать с ИИ в 2027, не покупая цирк инструментов.",
        "be": "FAQ для малога бізнесу: з чаго пачаць са ШІ ў 2027, не купляючы цырк інструментаў."
      }
    },
    {
      "key": "junior-faq",
      "title": {
        "en": "Junior FAQ",
        "ru": "FAQ джуна",
        "be": "FAQ джуна"
      },
      "prompt": {
        "en": "FAQ for juniors in IT: is frontend still a path in 2027, and what to learn this quarter.",
        "ru": "FAQ для джунов в IT: остаётся ли фронтенд путём в 2027 и что учить в этом квартале.",
        "be": "FAQ для джунаў у IT: ці застаецца франтэнд шляхам у 2027 і што вучыць у гэтым квартале."
      }
    },
    {
      "key": "sales-faq",
      "title": {
        "en": "Sales FAQ",
        "ru": "FAQ продаж",
        "be": "FAQ продажаў"
      },
      "prompt": {
        "en": "FAQ: why buyers in 2026 say they will DIY with AI, and how to answer without panic.",
        "ru": "FAQ: почему покупатели в 2026 говорят, что сделают сами через ИИ, и как отвечать без паники.",
        "be": "FAQ: чаму пакупнікі ў 2026 кажуць, што зробяць самі праз ШІ, і як адказваць без панікі."
      }
    },
    {
      "key": "price-faq",
      "title": {
        "en": "Price FAQ",
        "ru": "FAQ цены",
        "be": "FAQ цаны"
      },
      "prompt": {
        "en": "FAQ about pricing AI-assisted services: what clients pay for when drafts are cheap.",
        "ru": "FAQ про цену услуг с ИИ: за что клиент платит, когда черновики стали дешёвыми.",
        "be": "FAQ пра кошт паслуг са ШІ: за што кліент плаціць, калі чарнавікі сталі таннымі."
      }
    },
    {
      "key": "team-faq",
      "title": {
        "en": "Team FAQ",
        "ru": "FAQ команды",
        "be": "FAQ каманды"
      },
      "prompt": {
        "en": "FAQ for leads: how a 2027 product team splits work between people and agents.",
        "ru": "FAQ для лидов: как продуктовая команда 2027 делит работу между людьми и агентами.",
        "be": "FAQ для лідаў: як прадуктовая каманда 2027 дзеліць працу паміж людзьмі і агентамі."
      }
    }
  ],
  "finish_phrase": [
    {
      "key": "frontend-phrase",
      "title": {
        "en": "Frontend phrase",
        "ru": "Фраза про фронтенд",
        "be": "Фраза пра франтэнд"
      },
      "prompt": {
        "en": "Finish-the-phrase carousel: “In 2027 a frontend developer is still hired when ___.”",
        "ru": "Карусель «дополни фразу»: «В 2027 фронтендера всё ещё нанимают, когда ___».",
        "be": "Карусель «дапоўні фразу»: «У 2027 франтэндэра ўсё яшчэ наймаюць, калі ___»."
      }
    },
    {
      "key": "threads-phrase",
      "title": {
        "en": "Threads phrase",
        "ru": "Фраза Threads",
        "be": "Фраза Threads"
      },
      "prompt": {
        "en": "Finish the phrase for Threads: “A post works in 2026 when people ___.” Leave blanks for replies.",
        "ru": "Дополни фразу для Threads: «Пост в 2026 работает, когда люди ___». Оставь пропуски под ответы.",
        "be": "Дапоўні фразу для Threads: «Пост у 2026 працуе, калі людзі ___». Пакінь прабелы пад адказы."
      }
    },
    {
      "key": "marketing-phrase",
      "title": {
        "en": "Marketing phrase",
        "ru": "Фраза маркетинга",
        "be": "Фраза маркетынгу"
      },
      "prompt": {
        "en": "Finish the phrase: “Marketing died the day we started ___.” Make it reply-worthy.",
        "ru": "Дополни фразу: «Маркетинг умер в день, когда мы начали ___». Сделай так, чтобы хотелось ответить.",
        "be": "Дапоўні фразу: «Маркетынг памёр у дзень, калі мы пачалі ___». Зрабі так, каб хацелася адказаць."
      }
    },
    {
      "key": "ai-phrase",
      "title": {
        "en": "AI phrase",
        "ru": "Фраза про ИИ",
        "be": "Фраза пра ШІ"
      },
      "prompt": {
        "en": "Finish the phrase: “AI did not replace my job. It replaced ___.”",
        "ru": "Дополни фразу: «ИИ не заменил мою работу. Он заменил ___».",
        "be": "Дапоўні фразу: «ШІ не замяніў маю працу. Ён замяніў ___»."
      }
    },
    {
      "key": "founder-phrase",
      "title": {
        "en": "Founder phrase",
        "ru": "Фраза фаундера",
        "be": "Фраза фаўндэра"
      },
      "prompt": {
        "en": "Finish the phrase for founders: “In 2027 I still do ___ myself.”",
        "ru": "Дополни фразу для фаундеров: «В 2027 я всё ещё делаю ___ сам».",
        "be": "Дапоўні фразу для фаўндэраў: «У 2027 я ўсё яшчэ раблю ___ сам»."
      }
    },
    {
      "key": "it-phrase",
      "title": {
        "en": "IT phrase",
        "ru": "IT-фраза",
        "be": "IT-фраза"
      },
      "prompt": {
        "en": "Finish the phrase: “The IT skill that aged well in 2026 is ___.”",
        "ru": "Дополни фразу: «IT-навык, который хорошо состарился в 2026, — это ___».",
        "be": "Дапоўні фразу: «IT-навык, які добра састарэў у 2026, — гэта ___»."
      }
    },
    {
      "key": "brand-phrase",
      "title": {
        "en": "Brand phrase",
        "ru": "Фраза бренда",
        "be": "Фраза брэнда"
      },
      "prompt": {
        "en": "Finish the phrase: “Our brand sounds human when we ___.”",
        "ru": "Дополни фразу: «Наш бренд звучит по-человечески, когда мы ___».",
        "be": "Дапоўні фразу: «Наш брэнд гучыць па-чалавечы, калі мы ___»."
      }
    },
    {
      "key": "sales-phrase",
      "title": {
        "en": "Sales phrase",
        "ru": "Фраза продаж",
        "be": "Фраза продажаў"
      },
      "prompt": {
        "en": "Finish the phrase: “A deal in 2026 starts when the buyer says ___.”",
        "ru": "Дополни фразу: «Сделка в 2026 начинается, когда покупатель говорит ___».",
        "be": "Дапоўні фразу: «Здзелка ў 2026 пачынаецца, калі пакупнік кажа ___»."
      }
    }
  ],
  "flash_sale": [
    {
      "key": "tool-drop",
      "title": {
        "en": "Tool drop",
        "ru": "Дроп инструмента",
        "be": "Дроп інструмента"
      },
      "prompt": {
        "en": "Flash sale carousel for a 2026 AI tool: who it is for, this week's bonus, real deadline.",
        "ru": "Карусель flash sale для AI-инструмента 2026: кому подходит, бонус недели, реальный дедлайн.",
        "be": "Карусель flash sale для AI-інструмента 2026: каму падыходзіць, бонус тыдня, рэальны дэдлайн."
      }
    },
    {
      "key": "course-drop",
      "title": {
        "en": "Course drop",
        "ru": "Дроп курса",
        "be": "Дроп курса"
      },
      "prompt": {
        "en": "Flash sale for a frontend + AI course aimed at 2027 careers. Clear offer, no fake scarcity.",
        "ru": "Flash sale курса «фронтенд + ИИ» под карьеру 2027. Понятный оффер без фальшивого дефицита.",
        "be": "Flash sale курса «франтэнд + ШІ» пад кар’еру 2027. Зразумелы офер без фальшывага дэфіцыту."
      }
    },
    {
      "key": "studio-week",
      "title": {
        "en": "Studio week",
        "ru": "Неделя студии",
        "be": "Тыдзень студыі"
      },
      "prompt": {
        "en": "Flash sale for a design studio sprint: Threads carousels, brand kit, 7-day delivery.",
        "ru": "Flash sale спринта дизайн-студии: карусели для Threads, бренд-кит, сдача за 7 дней.",
        "be": "Flash sale спрынту дызайн-студыі: каруселі для Threads, брэнд-кіт, здача за 7 дзён."
      }
    },
    {
      "key": "marketing-pack",
      "title": {
        "en": "Marketing pack",
        "ru": "Маркетинг-пакет",
        "be": "Маркетынг-пакет"
      },
      "prompt": {
        "en": "Flash sale of a 2026 marketing pack: hooks, carousels, reply scripts for Threads.",
        "ru": "Flash sale маркетинг-пакета 2026: хуки, карусели, скрипты ответов для Threads.",
        "be": "Flash sale маркетынг-пакета 2026: хукі, каруселі, скрыпты адказаў для Threads."
      }
    },
    {
      "key": "audit-offer",
      "title": {
        "en": "Audit offer",
        "ru": "Оффер аудита",
        "be": "Офер аўдыту"
      },
      "prompt": {
        "en": "Flash sale: AI + frontend audit for product teams. What you get, who it is not for.",
        "ru": "Flash sale: аудит AI + фронтенд для продуктовых команд. Что входит и кому не подходит.",
        "be": "Flash sale: аўдыт AI + франтэнд для прадуктовых каманд. Што ўваходзіць і каму не падыходзіць."
      }
    },
    {
      "key": "b2b-seats",
      "title": {
        "en": "B2B seats",
        "ru": "B2B-места",
        "be": "B2B-месцы"
      },
      "prompt": {
        "en": "Flash sale of B2B seats for a 2027 workshop on agents and product taste.",
        "ru": "Flash sale мест на B2B-воркшоп 2027 про агентов и вкус продукта.",
        "be": "Flash sale месцаў на B2B-воркшоп 2027 пра агентаў і густ прадукту."
      }
    },
    {
      "key": "brand-kit",
      "title": {
        "en": "Brand kit",
        "ru": "Бренд-кит",
        "be": "Брэнд-кіт"
      },
      "prompt": {
        "en": "Flash sale for a brand kit that keeps AI drafts on-voice. Deadline, bonus, CTA.",
        "ru": "Flash sale бренд-кита, который держит AI-черновики в голосе бренда. Дедлайн, бонус, CTA.",
        "be": "Flash sale брэнд-кіта, які трымае AI-чарнавікі ў голасе брэнда. Дэдлайн, бонус, CTA."
      }
    },
    {
      "key": "founder-sprint",
      "title": {
        "en": "Founder sprint",
        "ru": "Спринт фаундера",
        "be": "Спрынт фаўндэра"
      },
      "prompt": {
        "en": "Flash sale: 14-day founder sprint to rebuild marketing for Threads in 2026.",
        "ru": "Flash sale: 14-дневный спринт фаундера, чтобы пересобрать маркетинг под Threads в 2026.",
        "be": "Flash sale: 14-дзённы спрынт фаўндэра, каб перазбраць маркетынг пад Threads у 2026."
      }
    }
  ],
  "hidden_features": [
    {
      "key": "threads-hidden",
      "title": {
        "en": "Threads hidden",
        "ru": "Скрытое в Threads",
        "be": "Схаванае ў Threads"
      },
      "prompt": {
        "en": "Hidden Threads features brands miss in 2026: quote posts, reply chains, carousel saves.",
        "ru": "Скрытые функции Threads, которые бренды пропускают в 2026: цитаты, цепочки ответов, сохранения каруселей.",
        "be": "Схаваныя функцыі Threads, якія брэнды прапускаюць у 2026: цытаты, ланцужкі адказаў, захаванні каруселяў."
      }
    },
    {
      "key": "ide-hidden",
      "title": {
        "en": "IDE hidden",
        "ru": "Скрытое в IDE",
        "be": "Схаванае ў IDE"
      },
      "prompt": {
        "en": "Hidden features of AI coding tools senior frontend engineers actually use in 2027.",
        "ru": "Скрытые функции AI-инструментов для кода, которыми сильные фронтендеры пользуются в 2027.",
        "be": "Схаваныя функцыі AI-інструментаў для кода, якімі моцныя франтэндэры карыстаюцца ў 2027."
      }
    },
    {
      "key": "analytics-hidden",
      "title": {
        "en": "Analytics hidden",
        "ru": "Скрытая аналитика",
        "be": "Схаваная аналітыка"
      },
      "prompt": {
        "en": "Hidden marketing analytics: saves, reply depth, assisted pipeline — not just reach.",
        "ru": "Скрытая маркетинговая аналитика: сохранения, глубина ответов, вклад в воронку — не только охват.",
        "be": "Схаваная маркетынгавая аналітыка: захаванні, глыбіня адказаў, уклад у варонку — не толькі ахоп."
      }
    },
    {
      "key": "agent-hidden",
      "title": {
        "en": "Agent hidden",
        "ru": "Скрытое у агентов",
        "be": "Схаванае ў агентаў"
      },
      "prompt": {
        "en": "Hidden agent settings businesses forget: memory, permissions, logs, kill switch.",
        "ru": "Скрытые настройки агентов, которые бизнес забывает: память, права, логи, аварийный стоп.",
        "be": "Схаваныя налады агентаў, якія бізнес забывае: памяць, правы, логі, аварыйны стоп."
      }
    },
    {
      "key": "design-hidden",
      "title": {
        "en": "Design hidden",
        "ru": "Скрытое в дизайне",
        "be": "Схаванае ў дызайне"
      },
      "prompt": {
        "en": "Hidden design-system features that keep AI-generated UI from looking generic.",
        "ru": "Скрытые функции дизайн-системы, которые не дают AI-UI выглядеть шаблонно.",
        "be": "Схаваныя функцыі дызайн-сістэмы, якія не даюць AI-UI выглядаць шаблонна."
      }
    },
    {
      "key": "crm-hidden",
      "title": {
        "en": "CRM hidden",
        "ru": "Скрытое в CRM",
        "be": "Схаванае ў CRM"
      },
      "prompt": {
        "en": "Hidden CRM moves for 2026 sales: reply-sourced leads from Threads, not just forms.",
        "ru": "Скрытые ходы CRM для продаж 2026: лиды из ответов в Threads, а не только из форм.",
        "be": "Схаваныя хады CRM для продажаў 2026: ліды з адказаў у Threads, а не толькі з формаў."
      }
    },
    {
      "key": "prompt-hidden",
      "title": {
        "en": "Prompt hidden",
        "ru": "Скрытое в промпте",
        "be": "Схаванае ў промпце"
      },
      "prompt": {
        "en": "Hidden prompt features: eval notes, brand constraints, and a reject list for slop.",
        "ru": "Скрытые функции промпта: заметки для eval, ограничения бренда и reject list для слопа.",
        "be": "Схаваныя функцыі промпта: нататкі для eval, абмежаванні брэнда і reject list для слопу."
      }
    },
    {
      "key": "career-hidden",
      "title": {
        "en": "Career hidden",
        "ru": "Скрытое в карьере",
        "be": "Схаванае ў кар’еры"
      },
      "prompt": {
        "en": "Hidden career features of 2027 IT work: taste, facilitation, and explaining trade-offs.",
        "ru": "Скрытые карьерные навыки IT 2027: вкус, фасилитация и умение объяснять компромиссы.",
        "be": "Схаваныя кар’ерныя навыкі IT 2027: густ, фасілітацыя і ўменне тлумачыць кампрамісы."
      }
    }
  ],
  "hot_take": [
    {
      "key": "ai-wont",
      "title": {
        "en": "AI will not",
        "ru": "ИИ не заменит",
        "be": "ШІ не заменіць"
      },
      "prompt": {
        "en": "Hot take: AI will not replace frontend developers in 2027 — it will replace ticket assemblers.",
        "ru": "Острый тезис: ИИ не заменит фронтендеров в 2027 — он заменит сборщиков экранов по тикетам.",
        "be": "Востры тэзіс: ШІ не заменіць франтэндэраў у 2027 — ён заменіць зборшчыкаў экранаў па тыкетах."
      }
    },
    {
      "key": "threads-reach",
      "title": {
        "en": "Reach is cheap",
        "ru": "Охват дешёвый",
        "be": "Ахоп танны"
      },
      "prompt": {
        "en": "Hot take: vanity reach on Threads is cheaper than one honest sales conversation.",
        "ru": "Острый тезис: тщеславный охват в Threads дешевле одного честного sales-разговора.",
        "be": "Востры тэзіс: пыхлівы ахоп у Threads таннейшы за адну шчырую sales-размову."
      }
    },
    {
      "key": "daily-slop",
      "title": {
        "en": "Daily slop",
        "ru": "Ежедневный слоп",
        "be": "Штодзённы слоп"
      },
      "prompt": {
        "en": "Hot take: posting AI slop daily on Threads kills trust faster than posting twice a week.",
        "ru": "Острый тезис: ежедневный AI-слоп в Threads убивает доверие быстрее, чем два поста в неделю.",
        "be": "Востры тэзіс: штодзённы AI-слоп у Threads забівае давер хутчэй, чым два пасты на тыдзень."
      }
    },
    {
      "key": "marketers",
      "title": {
        "en": "Marketers stay",
        "ru": "Маркетологи остаются",
        "be": "Маркетолагі застаюцца"
      },
      "prompt": {
        "en": "Hot take: AI will replace content calendars, not marketers who can run a room.",
        "ru": "Острый тезис: ИИ заменит контент-календари, а не маркетологов, которые умеют вести разговор.",
        "be": "Востры тэзіс: ШІ заменіць кантэнт-календары, а не маркетолагаў, якія ўмеюць весці размову."
      }
    },
    {
      "key": "juniors",
      "title": {
        "en": "Juniors 2027",
        "ru": "Джуны 2027",
        "be": "Джуны 2027"
      },
      "prompt": {
        "en": "Hot take: junior frontend roles shrink in 2027 unless juniors learn review, not just generation.",
        "ru": "Острый тезис: джуниор-фронтенд в 2027 сожмётся, если джуны не научатся ревью, а не только генерации.",
        "be": "Востры тэзіс: джуніёр-франтэнд у 2027 сціснецца, калі джуны не навучацца рэв’ю, а не толькі генерацыі."
      }
    },
    {
      "key": "business-tools",
      "title": {
        "en": "Too many tools",
        "ru": "Слишком много тулов",
        "be": "Занадта шмат тулаў"
      },
      "prompt": {
        "en": "Hot take: most businesses in 2026 do not need another AI tool. They need one owner and one metric.",
        "ru": "Острый тезис: большинству бизнесов в 2026 не нужен ещё один AI-инструмент. Нужны один владелец и одна метрика.",
        "be": "Востры тэзіс: большасці бізнесаў у 2026 не патрэбны яшчэ адзін AI-інструмент. Патрэбны адзін уладальнік і адна метрыка."
      }
    },
    {
      "key": "design-taste",
      "title": {
        "en": "Taste wins",
        "ru": "Вкус побеждает",
        "be": "Густ перамагае"
      },
      "prompt": {
        "en": "Hot take: when everyone can generate UI, taste becomes the only scarce frontend skill.",
        "ru": "Острый тезис: когда UI умеют генерировать все, вкус становится единственным дефицитным навыком фронтенда.",
        "be": "Востры тэзіс: калі UI умеюць генераваць усе, густ становіцца адзіным дэфіцытным навыкам франтэнда."
      }
    },
    {
      "key": "b2b-threads",
      "title": {
        "en": "B2B Threads",
        "ru": "B2B в Threads",
        "be": "B2B у Threads"
      },
      "prompt": {
        "en": "Hot take: Threads is not dead for B2B. Boring brand accounts are.",
        "ru": "Острый тезис: Threads не мёртв для B2B. Мертвы скучные бренд-аккаунты.",
        "be": "Востры тэзіс: Threads не мёртвы для B2B. Мёртвыя сумныя брэнд-акаўнты."
      }
    }
  ],
  "industry_secrets": [
    {
      "key": "hiring-secrets",
      "title": {
        "en": "Hiring secrets",
        "ru": "Секреты найма",
        "be": "Сакрэты найму"
      },
      "prompt": {
        "en": "Industry secrets of IT hiring in 2026: take-homes, AI screens, and what still proves seniority.",
        "ru": "Секреты IT-найма в 2026: тестовые, AI-скрининг и что всё ещё доказывает senior-уровень.",
        "be": "Сакрэты IT-найму ў 2026: тэставыя, AI-скрынінг і што ўсё яшчэ даказвае senior-узровень."
      }
    },
    {
      "key": "agency-secrets",
      "title": {
        "en": "Agency secrets",
        "ru": "Секреты агентств",
        "be": "Сакрэты агенцтваў"
      },
      "prompt": {
        "en": "Industry secrets of selling IT services in 2026: procurement, AI clauses, numbered case studies.",
        "ru": "Секреты продажи IT-услуг в 2026: закупки, AI-пункты в договоре, кейсы с цифрами.",
        "be": "Сакрэты продажу IT-паслуг у 2026: закупкі, AI-пункты ў дамове, кейсы з лічбамі."
      }
    },
    {
      "key": "threads-secrets",
      "title": {
        "en": "Threads secrets",
        "ru": "Секреты Threads",
        "be": "Сакрэты Threads"
      },
      "prompt": {
        "en": "Industry secrets of growing on Threads in 2026: replies beat polish, carousels beat threads of one-liners.",
        "ru": "Секреты роста в Threads в 2026: ответы сильнее лоска, карусели сильнее цепочек однострочников.",
        "be": "Сакрэты росту ў Threads у 2026: адказы мацнейшыя за лоск, каруселі мацнейшыя за ланцужкі аднарадкоўнікаў."
      }
    },
    {
      "key": "ai-budget",
      "title": {
        "en": "AI budget",
        "ru": "Бюджет на ИИ",
        "be": "Бюджэт на ШІ"
      },
      "prompt": {
        "en": "Industry secrets of AI budgets in 2027: where companies overspend and what finance actually asks.",
        "ru": "Секреты AI-бюджетов 2027: где компании переплачивают и что на самом деле спрашивает финансы.",
        "be": "Сакрэты AI-бюджэтаў 2027: дзе кампаніі пераплачваюць і што насамрэч пытае фінансы."
      }
    },
    {
      "key": "frontend-market",
      "title": {
        "en": "Frontend market",
        "ru": "Рынок фронтенда",
        "be": "Рынак франтэнда"
      },
      "prompt": {
        "en": "Industry secrets of the frontend market in 2027: which roles grow, which titles disappear.",
        "ru": "Секреты рынка фронтенда в 2027: какие роли растут, какие названия должностей исчезают.",
        "be": "Сакрэты рынку франтэнда ў 2027: якія ролі растуць, якія назвы пасад знікаюць."
      }
    },
    {
      "key": "marketing-org",
      "title": {
        "en": "Marketing org",
        "ru": "Маркетинг-команда",
        "be": "Маркетынг-каманда"
      },
      "prompt": {
        "en": "Industry secrets of 2026 marketing orgs: who owns prompts, who owns voice, who owns pipeline.",
        "ru": "Секреты маркетинговых команд 2026: кто владеет промптами, кто голосом, кто воронкой.",
        "be": "Сакрэты маркетынгавых каманд 2026: хто валодае промптамі, хто голасам, хто варонкай."
      }
    },
    {
      "key": "founder-dms",
      "title": {
        "en": "Founder DMs",
        "ru": "Директ фаундеров",
        "be": "Дырэкт фаўндэраў"
      },
      "prompt": {
        "en": "Industry secrets: types of people in IT DMs in 2026 and how operators actually reply.",
        "ru": "Секреты индустрии: типы людей в IT-директах 2026 и как операторы отвечают на самом деле.",
        "be": "Сакрэты індустрыі: тыпы людзей у IT-дырэктах 2026 і як аператары адказваюць насамрэч."
      }
    },
    {
      "key": "eval-secrets",
      "title": {
        "en": "Eval secrets",
        "ru": "Секреты evals",
        "be": "Сакрэты evals"
      },
      "prompt": {
        "en": "Industry secrets: how serious teams evaluate AI output before it hits customers.",
        "ru": "Секреты индустрии: как серьёзные команды проверяют вывод ИИ до того, как он дойдёт до клиентов.",
        "be": "Сакрэты індустрыі: як сур’ёзныя каманды правяраюць вывад ШІ да таго, як ён дойдзе да кліентаў."
      }
    }
  ],
  "lifehacks": [
    {
      "key": "reply-hack",
      "title": {
        "en": "Reply hack",
        "ru": "Лайфхак ответов",
        "be": "Лайфхак адказаў"
      },
      "prompt": {
        "en": "Lifehack: turn Threads replies into next week's carousel topics. A simple weekly loop.",
        "ru": "Лайфхак: превращай ответы в Threads в темы каруселей следующей недели. Простой недельный цикл.",
        "be": "Лайфхак: ператварай адказы ў Threads у тэмы каруселяў наступнага тыдня. Просты тыднёвы цыкл."
      }
    },
    {
      "key": "review-hack",
      "title": {
        "en": "Review hack",
        "ru": "Лайфхак ревью",
        "be": "Лайфхак рэв’ю"
      },
      "prompt": {
        "en": "Lifehack for frontend + AI: generate three variants, review one, ship the one with taste.",
        "ru": "Лайфхак для фронтенда с ИИ: сгенерируй три варианта, отревьюй один, выпусти тот, где есть вкус.",
        "be": "Лайфхак для франтэнда са ШІ: згенеруй тры варыянты, адрэв’юй адзін, выпусці той, дзе ёсць густ."
      }
    },
    {
      "key": "batch-hack",
      "title": {
        "en": "Batch hack",
        "ru": "Лайфхак батча",
        "be": "Лайфхак батча"
      },
      "prompt": {
        "en": "Lifehack: batch a week of Threads carousels in one sitting without sounding like a model.",
        "ru": "Лайфхак: собери неделю каруселей для Threads за один подход и не звучи как модель.",
        "be": "Лайфхак: збяры тыдзень каруселяў для Threads за адзін падыход і не гучы як мадэль."
      }
    },
    {
      "key": "prompt-hack",
      "title": {
        "en": "Prompt hack",
        "ru": "Лайфхак промпта",
        "be": "Лайфхак промпта"
      },
      "prompt": {
        "en": "Lifehack: a 3-line prompt recipe for marketing posts that still need a human last pass.",
        "ru": "Лайфхак: рецепт промпта из трёх строк для маркетинговых постов, которым всё ещё нужен человеческий проход.",
        "be": "Лайфхак: рэцэпт промпта з трох радкоў для маркетынгавых пастоў, якім усё яшчэ патрэбны чалавечы праход."
      }
    },
    {
      "key": "meeting-hack",
      "title": {
        "en": "Meeting hack",
        "ru": "Лайфхак встреч",
        "be": "Лайфхак сустрэч"
      },
      "prompt": {
        "en": "Lifehack for 2027 teams: let an agent draft notes, let a human write the decision.",
        "ru": "Лайфхак для команд 2027: агент пишет черновик заметок, человек формулирует решение.",
        "be": "Лайфхак для каманд 2027: агент піша чарнавік нататак, чалавек фармулюе рашэнне."
      }
    },
    {
      "key": "portfolio-hack",
      "title": {
        "en": "Portfolio hack",
        "ru": "Лайфхак портфолио",
        "be": "Лайфхак партфоліа"
      },
      "prompt": {
        "en": "Lifehack: a frontend portfolio in 2026 should show judgment, not only generated screens.",
        "ru": "Лайфхак: портфолио фронтендера в 2026 должно показывать суждение, а не только сгенерированные экраны.",
        "be": "Лайфхак: партфоліа франтэндэра ў 2026 павінна паказваць суджэнне, а не толькі згенераваныя экраны."
      }
    },
    {
      "key": "sales-hack",
      "title": {
        "en": "Sales hack",
        "ru": "Лайфхак продаж",
        "be": "Лайфхак продажаў"
      },
      "prompt": {
        "en": "Lifehack: answer “we will DIY with AI” with a 20-second cost of being wrong.",
        "ru": "Лайфхак: на «сделаем сами через ИИ» отвечай 20-секундной ценой ошибки.",
        "be": "Лайфхак: на «зробім самі праз ШІ» адказвай 20-секундным коштам памылкі."
      }
    },
    {
      "key": "kill-list",
      "title": {
        "en": "Kill list",
        "ru": "Kill list",
        "be": "Kill list"
      },
      "prompt": {
        "en": "Lifehack: keep a weekly kill list of generic AI drafts before they hit Threads.",
        "ru": "Лайфхак: веди еженедельный kill list шаблонных AI-черновиков до того, как они попадут в Threads.",
        "be": "Лайфхак: вядзі штотыднёвы kill list шаблонных AI-чарнавікоў да таго, як яны трапяць у Threads."
      }
    }
  ],
  "mini_lessons": [
    {
      "key": "taste-lesson",
      "title": {
        "en": "Taste lesson",
        "ru": "Урок вкуса",
        "be": "Урок густу"
      },
      "prompt": {
        "en": "Mini-lesson: what frontend taste means in 2027, with three before/after slides.",
        "ru": "Мини-урок: что такое вкус фронтенда в 2027, с тремя слайдами «до/после».",
        "be": "Міні-ўрок: што такое густ франтэнда ў 2027, з трыма слайдамі «да/пасля»."
      }
    },
    {
      "key": "hook-lesson",
      "title": {
        "en": "Hook lesson",
        "ru": "Урок хука",
        "be": "Урок хука"
      },
      "prompt": {
        "en": "Mini-lesson: how to write a Threads hook in 2026 that earns a reply, not just a like.",
        "ru": "Мини-урок: как написать хук для Threads в 2026, который собирает ответ, а не только лайк.",
        "be": "Міні-ўрок: як напісаць хук для Threads у 2026, які збірае адказ, а не толькі лайк."
      }
    },
    {
      "key": "eval-lesson",
      "title": {
        "en": "Eval lesson",
        "ru": "Урок evals",
        "be": "Урок evals"
      },
      "prompt": {
        "en": "Mini-lesson: a tiny eval set for marketing copy so AI drafts do not go live raw.",
        "ru": "Мини-урок: маленький набор evals для маркетинговых текстов, чтобы AI-черновики не уходили в эфир сырыми.",
        "be": "Міні-ўрок: маленькі набор evals для маркетынгавых тэкстаў, каб AI-чарнавікі не ішлі ў эфір сырымі."
      }
    },
    {
      "key": "agent-lesson",
      "title": {
        "en": "Agent lesson",
        "ru": "Урок агентов",
        "be": "Урок агентаў"
      },
      "prompt": {
        "en": "Mini-lesson: the first agent a small business should deploy in 2027, and the first one it should not.",
        "ru": "Мини-урок: первого агента, которого малому бизнесу стоит внедрить в 2027, и первого, которого не стоит.",
        "be": "Міні-ўрок: першага агента, якога маламу бізнесу варта ўкараніць у 2027, і першага, якога не варта."
      }
    },
    {
      "key": "career-lesson",
      "title": {
        "en": "Career lesson",
        "ru": "Урок карьеры",
        "be": "Урок кар’еры"
      },
      "prompt": {
        "en": "Mini-lesson: a 14-day skill plan if you are a frontend developer watching AI in 2026.",
        "ru": "Мини-урок: план навыков на 14 дней, если ты фронтендер и смотришь на ИИ в 2026.",
        "be": "Міні-ўрок: план навыкаў на 14 дзён, калі ты франтэндэр і глядзіш на ШІ ў 2026."
      }
    },
    {
      "key": "offer-lesson",
      "title": {
        "en": "Offer lesson",
        "ru": "Урок оффера",
        "be": "Урок офера"
      },
      "prompt": {
        "en": "Mini-lesson: how to explain a 2026 offer in six slides without sounding like a landing page.",
        "ru": "Мини-урок: как объяснить оффер 2026 за шесть слайдов и не звучать как лендинг.",
        "be": "Міні-ўрок: як растлумачыць офер 2026 за шэсць слайдаў і не гучаць як лэндынг."
      }
    },
    {
      "key": "voice-lesson",
      "title": {
        "en": "Voice lesson",
        "ru": "Урок голоса",
        "be": "Урок голасу"
      },
      "prompt": {
        "en": "Mini-lesson: how a business brand should sound in 2027 after AI drafts.",
        "ru": "Мини-урок: как должен звучать бизнес-бренд в 2027 после AI-черновиков.",
        "be": "Міні-ўрок: як павінен гучаць бізнес-брэнд у 2027 пасля AI-чарнавікоў."
      }
    },
    {
      "key": "metrics-lesson",
      "title": {
        "en": "Metrics lesson",
        "ru": "Урок метрик",
        "be": "Урок метрык"
      },
      "prompt": {
        "en": "Mini-lesson: three marketing metrics that matter on Threads in 2026.",
        "ru": "Мини-урок: три маркетинговые метрики, которые важны в Threads в 2026.",
        "be": "Міні-ўрок: тры маркетынгавыя метрыкі, якія важныя ў Threads у 2026."
      }
    }
  ],
  "objection": [
    {
      "key": "diy-ai",
      "title": {
        "en": "DIY with AI",
        "ru": "Сделаем сами",
        "be": "Зробім самі"
      },
      "prompt": {
        "en": "Objection: “we will DIY with AI.” Empathize, then show where humans still win.",
        "ru": "Возражение: «сделаем сами через ИИ». Сначала эмпатия, потом где человек всё ещё выигрывает.",
        "be": "Пярэчанне: «зробім самі праз ШІ». Спачатку эмпатыя, потым дзе чалавек усё яшчэ выйграе."
      }
    },
    {
      "key": "threads-dead",
      "title": {
        "en": "Threads is dead",
        "ru": "Threads мёртв",
        "be": "Threads мёртвы"
      },
      "prompt": {
        "en": "Objection: “Threads is dead for our business.” Take the fear seriously, then the counter.",
        "ru": "Возражение: «Threads мёртв для нашего бизнеса». Прими страх всерьёз, потом контраргумент.",
        "be": "Пярэчанне: «Threads мёртвы для нашага бізнесу». Прымі страх усур’ёз, потым контраргумент."
      }
    },
    {
      "key": "frontend-dead",
      "title": {
        "en": "Frontend is dead",
        "ru": "Фронтенд мёртв",
        "be": "Франтэнд мёртвы"
      },
      "prompt": {
        "en": "Objection: “frontend is a dead career in 2027.” Separate hype from hiring reality.",
        "ru": "Возражение: «фронтенд — мёртвая карьера в 2027». Отдели хайп от реальности найма.",
        "be": "Пярэчанне: «франтэнд — мёртвая кар’ера ў 2027». Аддзялі хайп ад рэальнасці найму."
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
        "en": "Objection: “we have no time for Threads.” Show a 90-minute weekly system.",
        "ru": "Возражение: «у нас нет времени на Threads». Покажи недельную систему на 90 минут.",
        "be": "Пярэчанне: «у нас няма часу на Threads». Пакажы тыднёвую сістэму на 90 хвілін."
      }
    },
    {
      "key": "ai-cheap",
      "title": {
        "en": "AI is cheaper",
        "ru": "ИИ дешевле",
        "be": "ШІ таннейшы"
      },
      "prompt": {
        "en": "Objection: “AI content is cheaper.” Compare cost, risk, and brand damage.",
        "ru": "Возражение: «AI-контент дешевле». Сравни цену, риск и ущерб бренду.",
        "be": "Пярэчанне: «AI-кантэнт таннейшы». Параўнай кошт, рызыку і шкоду брэнду."
      }
    },
    {
      "key": "wait-2027",
      "title": {
        "en": "Wait for 2027",
        "ru": "Подождём 2027",
        "be": "Пачакаем 2027"
      },
      "prompt": {
        "en": "Objection: “we will adopt AI in 2027.” Show the cost of waiting one more year.",
        "ru": "Возражение: «внедрим ИИ в 2027». Покажи цену ожидания ещё одного года.",
        "be": "Пярэчанне: «укаранім ШІ ў 2027». Пакажы кошт чакання яшчэ аднаго года."
      }
    },
    {
      "key": "brand-risk",
      "title": {
        "en": "Brand risk",
        "ru": "Риск бренда",
        "be": "Рызыка брэнда"
      },
      "prompt": {
        "en": "Objection: “AI will make our brand generic.” Give a review ritual that keeps voice.",
        "ru": "Возражение: «ИИ сделает бренд шаблонным». Дай ритуал ревью, который сохраняет голос.",
        "be": "Пярэчанне: «ШІ зробіць брэнд шаблонным». Дай рытуал рэв’ю, які захоўвае голас."
      }
    },
    {
      "key": "no-budget",
      "title": {
        "en": "No budget",
        "ru": "Нет бюджета",
        "be": "Няма бюджэту"
      },
      "prompt": {
        "en": "Objection: “no budget for a studio.” Show a smaller first step that still ships.",
        "ru": "Возражение: «нет бюджета на студию». Покажи меньший первый шаг, который всё равно выходит в прод.",
        "be": "Пярэчанне: «няма бюджэту на студыю». Пакажы меншы першы крок, які ўсё роўна выходзіць у прод."
      }
    }
  ],
  "mood": [
    {
      "key": "morning-field",
      "title": {
        "en": "Morning field",
        "ru": "Утро в поле",
        "be": "Раніца ў полі"
      },
      "prompt": {
        "en": "Mood photo diary: a morning outside the city, fog, pale mats, and one short caption about the cold air.",
        "ru": "Фотодневник: утро за городом, туман, светлое паспарту и короткая подпись про холодный воздух.",
        "be": "Фотадзённік: раніца за горадам, туман, светлае паспарту і кароткая подпіс пра халоднае паветра."
      }
    },
    {
      "key": "quiet-interior",
      "title": {
        "en": "Quiet interior",
        "ru": "Тихий интерьер",
        "be": "Ціхі інтэр’ер"
      },
      "prompt": {
        "en": "Mood carousel of a quiet interior: linen, window light, and a line about the sound of the room.",
        "ru": "Мудборд тихого интерьера: лён, оконный свет и строка про звук комнаты.",
        "be": "Мудборд ціхага інтэр’еру: лён, аконнае святло і радок пра гук пакоя."
      }
    },
    {
      "key": "coat-weather",
      "title": {
        "en": "Coat weather",
        "ru": "Погода для пальто",
        "be": "Надвор’е для паліто"
      },
      "prompt": {
        "en": "Fashion mood series: one coat, wet pavement, and captions that name the material rather than the brand.",
        "ru": "Мудборд одежды: одно пальто, мокрый асфальт и подписи про материал, а не про бренд.",
        "be": "Мудборд адзення: адно паліто, мокры асфальт і подпісы пра матэрыял, а не пра брэнд."
      }
    },
    {
      "key": "lake-walk",
      "title": {
        "en": "Lake walk",
        "ru": "Прогулка у озера",
        "be": "Прагулка ля возера"
      },
      "prompt": {
        "en": "Travel mood diary by a lake: wide shot, texture close-up, reflection, then a quiet closing card.",
        "ru": "Путевой фотодневник у озера: общий план, фактура крупно, отражение и тихая финальная карточка.",
        "be": "Падарожны фотадзённік ля возера: агульны план, фактура буйна, адлюстраванне і ціхая фінальная картка."
      }
    },
    {
      "key": "market-morning",
      "title": {
        "en": "Market morning",
        "ru": "Утро на рынке",
        "be": "Раніца на рынку"
      },
      "prompt": {
        "en": "Everyday mood notes from a morning market: fruit skins, paper bags, and the smell that the photo cannot show.",
        "ru": "Бытовые заметки с утреннего рынка: кожура, бумажные пакеты и запах, который фото не передаёт.",
        "be": "Побытавыя нататкі з ранішняга рынку: лупіна, папяровыя пакеты і пах, які фота не перадае."
      }
    },
    {
      "key": "studio-table",
      "title": {
        "en": "Studio table",
        "ru": "Стол в студии",
        "be": "Стол у студыі"
      },
      "prompt": {
        "en": "Mood board of a studio table: paper, thread, window light, almost no copy.",
        "ru": "Мудборд стола в студии: бумага, нитки, оконный свет, почти без текста.",
        "be": "Мудборд стала ў студыі: папера, ніткі, аконнае святло, амаль без тэксту."
      }
    },
    {
      "key": "rain-city",
      "title": {
        "en": "Rain city",
        "ru": "Город под дождём",
        "be": "Горад пад дажджом"
      },
      "prompt": {
        "en": "City mood after rain: reflections, one umbrella, and a caption of two words.",
        "ru": "Городской мудборд после дождя: отражения, один зонт и подпись из двух слов.",
        "be": "Гарадскі мудборд пасля дажджу: адлюстраванні, адзін парасон і подпіс з двух слоў."
      }
    },
    {
      "key": "evening-return",
      "title": {
        "en": "Evening return",
        "ru": "Вечернее возвращение",
        "be": "Вячэрняе вяртанне"
      },
      "prompt": {
        "en": "End a mood series with a dark text card: what stayed in memory after the walk.",
        "ru": "Закончи мудборд тёмной текстовой карточкой: что осталось в памяти после прогулки.",
        "be": "Скончы мудборд цёмнай тэкставай карткай: што засталося ў памяці пасля прагулкі."
      }
    }
  ],
  "vibe": [
    {
      "key": "founder-week",
      "title": {
        "en": "Founder week",
        "ru": "Неделя фаундера",
        "be": "Тыдзень фаўндэра"
      },
      "prompt": {
        "en": "Vibe note: a founder week in 2026 — agents, reviews, and one decision you refused to automate.",
        "ru": "Вайб-заметка: неделя фаундера в 2026 — агенты, ревью и одно решение, которое ты отказался автоматизировать.",
        "be": "Вайб-нататка: тыдзень фаўндэра ў 2026 — агенты, рэв’ю і адно рашэнне, якое ты адмовіўся аўтаматызаваць."
      }
    },
    {
      "key": "it-day",
      "title": {
        "en": "IT day",
        "ru": "День в IT",
        "be": "Дзень у IT"
      },
      "prompt": {
        "en": "A day in an IT team that already uses agents. Honest hours, not aesthetic lies.",
        "ru": "День IT-команды, которая уже работает с агентами. Честные часы, не эстетика ради ленты.",
        "be": "Дзень IT-каманды, якая ўжо працуе з агентамі. Шчырыя гадзіны, не эстэтыка дзеля стужкі."
      }
    },
    {
      "key": "threads-night",
      "title": {
        "en": "Threads night",
        "ru": "Вечер Threads",
        "be": "Вечар Threads"
      },
      "prompt": {
        "en": "Vibe carousel: posting on Threads at night in 2026, replies, and the slide that finally clicked.",
        "ru": "Вайб-карусель: ночной постинг в Threads в 2026, ответы и слайд, который наконец щёлкнул.",
        "be": "Вайб-карусель: начны постынг у Threads у 2026, адказы і слайд, які нарэшце пстрыкнуў."
      }
    },
    {
      "key": "after-launch",
      "title": {
        "en": "After launch",
        "ru": "После релиза",
        "be": "Пасля рэлізу"
      },
      "prompt": {
        "en": "Vibe note after an AI feature launch: what broke, what users loved, what you will not repeat.",
        "ru": "Вайб-заметка после релиза AI-фичи: что сломалось, что полюбили пользователи, что не повторишь.",
        "be": "Вайб-нататка пасля рэлізу AI-фічы: што зламалася, што палюбілі карыстальнікі, што не паўторыш."
      }
    },
    {
      "key": "marketing-room",
      "title": {
        "en": "Marketing room",
        "ru": "Маркетинг-комната",
        "be": "Маркетынг-пакой"
      },
      "prompt": {
        "en": "Vibe of a 2026 marketing room: prompts on the wall, a human still choosing the line.",
        "ru": "Вайб маркетинг-комнаты 2026: промпты на стене, строку всё ещё выбирает человек.",
        "be": "Вайб маркетынг-пакоя 2026: промпты на сцяне, радок усё яшчэ выбірае чалавек."
      }
    },
    {
      "key": "junior-night",
      "title": {
        "en": "Junior night",
        "ru": "Вечер джуна",
        "be": "Вечар джуна"
      },
      "prompt": {
        "en": "Vibe note from a junior frontend developer in 2026: fear, practice, and one small win.",
        "ru": "Вайб-заметка джуниор-фронтендера в 2026: страх, практика и одна маленькая победа.",
        "be": "Вайб-нататка джуніёр-франтэндэра ў 2026: страх, практыка і адна маленькая перамога."
      }
    },
    {
      "key": "business-sunday",
      "title": {
        "en": "Business Sunday",
        "ru": "Воскресенье бизнеса",
        "be": "Нядзеля бізнесу"
      },
      "prompt": {
        "en": "Sunday vibe for a small business: what AI handled this week, what still needed a person.",
        "ru": "Воскресный вайб малого бизнеса: что на этой неделе взял ИИ, что всё ещё требовало человека.",
        "be": "Нядзельны вайб малога бізнесу: што на гэтым тыдні ўзяў ШІ, што ўсё яшчэ патрабавала чалавека."
      }
    },
    {
      "key": "studio-close",
      "title": {
        "en": "Studio close",
        "ru": "Закрытие студии",
        "be": "Закрыццё студыі"
      },
      "prompt": {
        "en": "End-of-day studio vibe: drafts, rejects, and the carousel that is ready for Threads.",
        "ru": "Вайб конца дня в студии: черновики, отказы и карусель, которая готова к Threads.",
        "be": "Вайб канца дня ў студыі: чарнавікі, адмовы і карусель, якая гатовая да Threads."
      }
    }
  ],
  "dev_tools": [
    {
      "key": "review-diff",
      "title": {
        "en": "Review the diff",
        "ru": "Сначала дифф",
        "be": "Спачатку дыф"
      },
      "prompt": {
        "en": "Threads carousel of developer tools: first who they are for, then a real tool, its live link, and a laptop screenshot of a code review.",
        "ru": "Карусель Threads про инструменты: сначала для кого подборка, затем реальный инструмент, живая ссылка и скрин ревью кода в ноутбуке.",
        "be": "Карусель Threads пра інструменты: спачатку для каго падборка, потым сапраўдны інструмент, жывая спасылка і скрын рэв’ю кода ў ноўтбуку."
      }
    },
    {
      "key": "cli-week",
      "title": {
        "en": "CLI week",
        "ru": "Неделя CLI",
        "be": "Тыдзень CLI"
      },
      "prompt": {
        "en": "For frontend developers: first who the stack is for, then three real CLI tools with official links, one laptop screen per Threads card, and a question at the end.",
        "ru": "Для фронтендеров: сначала для кого стек, затем три реальных CLI-инструмента с официальными ссылками, один экран ноутбука на карточку Threads и вопрос в конце.",
        "be": "Для франтэндэраў: спачатку для каго стэк, потым тры сапраўдныя CLI-інструменты з афіцыйнымі спасылкамі, адзін экран ноўтбука на картку Threads і пытанне ў канцы."
      }
    }
  ],
  "screenshots": [
    {
      "key": "product-tour",
      "title": {
        "en": "Product tour",
        "ru": "Тур по продукту",
        "be": "Тур па прадукце"
      },
      "prompt": {
        "en": "Threads product tour: first who the product is for, then one app screen in a phone mockup, and a closing question.",
        "ru": "Тур по продукту для Threads: сначала для кого продукт, затем один экран в мокапе телефона и вопрос в конце.",
        "be": "Тур па прадукце для Threads: спачатку для каго прадукт, потым адзін экран у макапе тэлефона і пытанне ў канцы."
      }
    },
    {
      "key": "feature-launch",
      "title": {
        "en": "Feature launch",
        "ru": "Запуск фичи",
        "be": "Запуск фічы"
      },
      "prompt": {
        "en": "Launch a new feature on Threads: first who it is for, then two phone screens, and a reply prompt.",
        "ru": "Запусти новую фичу в Threads: сначала для кого она, затем два экрана телефона и вопрос к ответам.",
        "be": "Запусці новую фічу ў Threads: спачатку для каго яна, потым два экраны тэлефона і пытанне да адказаў."
      }
    }
  ],
  "resources": [
    {
      "key": "four-links",
      "title": {
        "en": "Four links",
        "ru": "Четыре ссылки",
        "be": "Чатыры спасылкі"
      },
      "prompt": {
        "en": "Threads resource roundup: first who the links are for, then real sites with live URLs and a tablet mockup.",
        "ru": "Подборка ресурсов для Threads: сначала для кого ссылки, затем реальные сайты с живыми адресами и мокап планшета.",
        "be": "Падборка рэсурсаў для Threads: спачатку для каго спасылкі, потым сапраўдныя сайты з жывымі адрасамі і макап планшэта."
      }
    },
    {
      "key": "save-shelf",
      "title": {
        "en": "Save shelf",
        "ru": "Полка сохранений",
        "be": "Паліца захаванняў"
      },
      "prompt": {
        "en": "A weekly shelf for designers: first who the resources are for, then name, why open it, a live link, and a tablet screenshot.",
        "ru": "Недельная полка для дизайнеров: сначала для кого ресурсы, затем имя, зачем открыть, живая ссылка и скрин планшета.",
        "be": "Тыднёвая паліца для дызайнераў: спачатку для каго рэсурсы, потым імя, навошта адкрыць, жывая спасылка і скрын планшэта."
      }
    }
  ]
};
