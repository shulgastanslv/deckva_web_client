import { isAppLocale, type AppLocale } from "@/lib/i18n/config";
import { STARTER_TOPICS } from "@/lib/studio/starter-topics";

type Localized = { en: string; ru: string; be: string };

/**
 * Extra full carousel briefs for Tab / rotating ghost text.
 * Kept separate from STARTER_TOPICS so home chips stay Threads-focused.
 */
const EXTRA_TOPICS: readonly Localized[] = [
  {
    en: "A product launch carousel in six slides: the offer, who it is for, the proof, the details, and a clear next step.",
    ru: "Карусель запуска продукта в шесть слайдов: оффер, для кого, доказательство, детали и понятный следующий шаг.",
    be: "Карусель запуску прадукту ў шэсць слайдаў: афер, для каго, доказ, дэталі і зразумелы наступны крок.",
  },
  {
    en: "A how-to carousel that teaches one skill from zero: tools, first step, common mistake, practice, and the result.",
    ru: "Карусель how-to, которая учит одному навыку с нуля: инструменты, первый шаг, частая ошибка, практика и результат.",
    be: "Карусель how-to, якая вучыць аднаму навыку з нуля: інструменты, першы крок, частая памылка, практыка і вынік.",
  },
  {
    en: "An offer carousel without hard sell: the pain, the fix, what is included, the price range, and how to start.",
    ru: "Карусель оффера без жёсткой продажи: боль, решение, что входит, вилка цены и как начать.",
    be: "Карусель афера без жорсткага продажу: боль, рашэнне, што ўваходзіць, вілка цаны і як пачаць.",
  },
  {
    en: "Seven concrete tips for beginners in your niche, each tip one slide, ending with a save-worthy recap.",
    ru: "Сем конкретных советов для новичков в нише — по одному на слайд — и в конце выжимка, которую сохранят.",
    be: "Сем канкрэтных парад для пачаткоўцаў у нішы — па адным на слайд — і ў канцы выціска, якую захаваюць.",
  },
  {
    en: "A short case study carousel: context, the mess, what changed, the number, the lesson, and one question.",
    ru: "Короткий кейс в карусели: контекст, бардак, что изменилось, цифра, урок и один вопрос.",
    be: "Кароткі кейс у каруселі: кантэкст, беспарадак, што змянілася, лічба, урок і адно пытанне.",
  },
  {
    en: "Compare two approaches side by side: when each wins, when each fails, and a clear recommendation.",
    ru: "Сравнение двух подходов рядом: когда побеждает каждый, где ломается, и ясная рекомендация.",
    be: "Параўнанне двух падыходаў побач: калі перамагае кожны, дзе ламаецца, і ясная рэкамендацыя.",
  },
  {
    en: "A checklist people can save: one item per slide, specific enough to do today, last slide is ready.",
    ru: "Чеклист, который сохранят: один пункт на слайд, достаточно конкретный, чтобы сделать сегодня; последний — «готово».",
    be: "Чэкліст, які захаваюць: адзін пункт на слайд, дастаткова канкрэтны, каб зрабіць сёння; апошні — «гатова».",
  },
  {
    en: "Myth vs truth in your niche: three myths, the real habit behind each, and a takeaway CTA.",
    ru: "Миф против правды в нише: три мифа, реальная привычка вместо каждого и финальный вывод.",
    be: "Міф супраць праўды ў нішы: тры міфы, рэальная звычка замест кожнага і фінальны вывад.",
  },
  {
    en: "A simple framework carousel: name the model, walk four stages, show how to apply it this week.",
    ru: "Карусель простого фреймворка: название модели, четыре этапа и как применить на этой неделе.",
    be: "Карусель простага фрэймворка: назва мадэлі, чатыры этапы і як ужыць на гэтым тыдні.",
  },
  {
    en: "Pricing explained without fluff: who each tier is for, what is in, what is out, how to choose.",
    ru: "Прайс без воды: для кого каждый тариф, что входит, чего нет и как выбрать.",
    be: "Прайс без вады: для каго кожны тарыф, што ўваходзіць, чаго няма і як выбраць.",
  },
  {
    en: "An aesthetic lifestyle carousel: soft cover hook, calm mid slides, and a gentle CTA — not salesy.",
    ru: "Эстетичная lifestyle-карусель: мягкий хук на обложке, спокойные средние слайды и тихий CTA без продажи.",
    be: "Эстэтычная lifestyle-карусель: мяккі хук на вокладцы, спакойныя сярэднія слайды і ціхі CTA без продажу.",
  },
  {
    en: "A soft launch plan in seven slides: tease, waitlist, proof, early access, price, FAQ, open doors.",
    ru: "План мягкого запуска в семь слайдов: тизер, waitlist, доказательство, ранний доступ, цена, FAQ, открытие.",
    be: "План мяккага запуску ў сем слайдаў: цізер, waitlist, доказ, ранні доступ, цана, FAQ, адкрыццё.",
  },
  {
    en: "Instagram hooks that still stop the scroll in 2026, with an example line for each pattern.",
    ru: "Хуки для Instagram, которые в 2026 ещё останавливают ленту, с примером строки для каждого приёма.",
    be: "Хукі для Instagram, якія ў 2026 яшчэ спыняюць стужку, з прыкладам радка для кожнага прыёму.",
  },
  {
    en: "LinkedIn carousel on saying no at work: five scripts that stay professional and keep the door open.",
    ru: "Карусель для LinkedIn про «нет» на работе: пять формулировок, которые звучат профессионально и оставляют дверь открытой.",
    be: "Карусель для LinkedIn пра «не» на працы: пяць фармулёвак, якія гучаць прафесійна і пакідаюць дзверы адкрытымі.",
  },
  {
    en: "A brand voice cheat sheet: words to use, words to drop, tone examples, and a before/after line.",
    ru: "Шпаргалка голоса бренда: какие слова брать, какие выкинуть, примеры тона и строка до/после.",
    be: "Шпаргалка голасу брэнда: якія словы браць, якія выкінуць, прыклады тону і радок да/пасля.",
  },
  {
    en: "Typography mistakes that ruin carousels, each with a fix you can apply in five minutes.",
    ru: "Ошибки типографики, которые портят карусели, и быстрый фикс на пять минут для каждой.",
    be: "Памылкі тыпаграфікі, якія псуюць каруселі, і хуткі фікс на пяць хвілін для кожнай.",
  },
  {
    en: "Color palette rules for beginners: contrast, accent, background, and one example palette to steal.",
    ru: "Правила палитры для новичков: контраст, акцент, фон и одна готовая палитра, которую можно взять.",
    be: "Правілы палітры для пачаткоўцаў: кантраст, акцэнт, фон і адна гатовая палітра, якую можна ўзяць.",
  },
  {
    en: "Turn a blog post into a carousel: cut the outline, pick the slides, rewrite hooks, drop the fluff.",
    ru: "Как превратить статью в карусель: вырезать план, выбрать слайды, переписать хуки и убрать воду.",
    be: "Як ператварыць артыкул у карусель: выразаць план, выбраць слайды, перапісаць хукі і прыбраць ваду.",
  },
  {
    en: "SaaS feature announcement in six slides: problem, feature, who benefits, how it works, proof, CTA.",
    ru: "Анонс фичи SaaS в шесть слайдов: проблема, фича, кому полезно, как работает, доказательство, CTA.",
    be: "Анонс фічы SaaS у шэсць слайдаў: праблема, фіча, каму карысна, як працуе, доказ, CTA.",
  },
  {
    en: "Customer success story arc: before, trigger, what you did together, metric, quote, invite to talk.",
    ru: "История успеха клиента: было, триггер, что сделали вместе, метрика, цитата, приглашение поговорить.",
    be: "Гісторыя поспеху кліента: было, трыгер, што зрабілі разам, метрыка, цытата, запрашэнне пагаварыць.",
  },
  {
    en: "Objection handling for sales: five objections, short answers, and the question that moves forward.",
    ru: "Работа с возражениями: пять возражений, короткие ответы и вопрос, который двигает дальше.",
    be: "Праца з пярэчаннямі: пяць пярэчанняў, кароткія адказы і пытанне, якое рухае далей.",
  },
  {
    en: "First 90 days in a new role: week-one goals, month-one proof, relationships to build, traps to skip.",
    ru: "Первые 90 дней на новой роли: цели первой недели, доказательство первого месяца, связи и ловушки.",
    be: "Першыя 90 дзён на новай ролі: мэты першага тыдня, доказ першага месяца, сувязі і пасткі.",
  },
  {
    en: "Burnout early warning signs with one small reset for each — practical, not preachy.",
    ru: "Ранние признаки выгорания и маленький сброс для каждого — практично, без морали.",
    be: "Раннія прыкметы выгарання і маленькі скід для кожнага — практычна, без маралі.",
  },
  {
    en: "Desk setup under a small budget: must-haves, nice-to-haves, what to skip, and a photo layout tip.",
    ru: "Рабочее место на небольшом бюджете: must-have, nice-to-have, что пропустить и совет по раскладке в кадре.",
    be: "Працоўнае месца на невялікім бюджэце: must-have, nice-to-have, што прапусціць і парада па раскладцы ў кадры.",
  },
  {
    en: "Phone video tips for Reels: light, framing, audio, hook in three seconds, and one edit rule.",
    ru: "Советы по видео с телефона для Reels: свет, кадр, звук, хук за три секунды и одно правило монтажа.",
    be: "Парады па відэа з тэлефона для Reels: святло, кадр, гук, хук за тры секунды і адно правіла мантажу.",
  },
  {
    en: "YouTube intro that does not waste time: promise, proof, roadmap, and why stay for the full video.",
    ru: "Интро для YouTube без потери времени: обещание, доказательство, план ролика и зачем смотреть до конца.",
    be: "Інтро для YouTube без страты часу: абяцанне, доказ, план роліка і навошта глядзець да канца.",
  },
  {
    en: "Newsletter welcome series in five emails: who you are, what you send, first win, social proof, soft ask.",
    ru: "Приветственная серия рассылки в пять писем: кто ты, что присылаешь, первая польза, соцдоказательство, мягкая просьба.",
    be: "Вітальная серыя рассылкі ў пяць лістоў: хто ты, што прысылаеш, першая карысць, сацдоказ, мяккая просьба.",
  },
  {
    en: "Course module teaser: the outcome, three lessons inside, who it is for, and how to join.",
    ru: "Тизер модуля курса: результат, три урока внутри, для кого и как попасть.",
    be: "Цізер модуля курса: вынік, тры ўрокі ўнутры, для каго і як трапіць.",
  },
  {
    en: "AI workflow that saves one hour a day: the stack, the prompt pattern, what you still do by hand.",
    ru: "ИИ-воркфлоу, который экономит час в день: стек, шаблон промпта и что всё ещё делаешь руками.",
    be: "ІІ-воркфлоу, які эканоміць гадзіну ў дзень: стэк, шаблон промпта і што ўсё яшчэ робіш рукамі.",
  },
  {
    en: "Accessibility checklist for social posts: contrast, alt text, captions, readable type, and tap targets.",
    ru: "Чеклист доступности для постов: контраст, alt, субтитры, читаемый текст и зоны нажатия.",
    be: "Чэкліст даступнасці для постаў: кантраст, alt, субтытры, чытэны тэкст і зоны націску.",
  },
  {
    en: "Negotiate a raise with proof: the number, the evidence, the ask script, and what to do if they stall.",
    ru: "Как просить повышение с доказательствами: цифра, факты, скрипт просьбы и что делать, если тянут.",
    be: "Як прасіць павышэнне з доказамі: лічба, факты, скрыпт просьбы і што рабіць, калі цягнуць.",
  },
  {
    en: "Personal brand for quiet people: three content types that do not require dancing on camera.",
    ru: "Личный бренд для тихих: три формата контента, где не нужно танцевать в камеру.",
    be: "Асабісты брэнд для ціхіх: тры фарматы кантэнту, дзе не трэба танцаваць у камеру.",
  },
  {
    en: "MVP scope that ships: must-build, later, never, and the one metric that means it worked.",
    ru: "Скоп MVP, который реально шипится: must-build, позже, никогда и одна метрика успеха.",
    be: "Скоп MVP, які рэальна шыпіцца: must-build, пазней, ніколі і адна метрыка поспеху.",
  },
  {
    en: "User interview questions that dig: warm-up, jobs-to-be-done, friction, and the closing ask.",
    ru: "Вопросы для интервью с пользователями: разогрев, jobs-to-be-done, трение и финальная просьба.",
    be: "Пытанні для інтэрв'ю з карыстальнікамі: разагрэў, jobs-to-be-done, трэнне і фінальная просьба.",
  },
  {
    en: "Crisis response template for social: acknowledge, facts, next step, where updates land, contact.",
    ru: "Шаблон кризисного ответа в соцсетях: признание, факты, следующий шаг, где обновления, контакт.",
    be: "Шаблон крызіснага адказу ў сацсетках: прызнанне, факты, наступны крок, дзе абнаўленні, кантакт.",
  },
  {
    en: "Milestone year recap without bragging: numbers, lessons, misses, thanks, and one bet for next year.",
    ru: "Итоги года без хвастовства: цифры, уроки, промахи, благодарности и одна ставка на следующий год.",
    be: "Вынікі года без хвальбы: лічбы, урокі, промахі, падзякі і адна стаўка на наступны год.",
  },
  {
    en: "Second brain starter kit: capture, organize, review cadence, and the three apps you actually need.",
    ru: "Стартовый second brain: захват, организация, ритм ревью и три приложения, которые реально нужны.",
    be: "Стартавы second brain: захоп, арганізацыя, рытм рэв'ю і тры прыкладанні, якія рэальна патрэбныя.",
  },
  {
    en: "Figma tips for non-designers: frames, auto-layout basics, components, export, and naming that sticks.",
    ru: "Советы по Figma для не-дизайнеров: фреймы, основы auto-layout, компоненты, экспорт и понятные имена.",
    be: "Парады па Figma для не-дызайнераў: фрэймы, асновы auto-layout, кампаненты, экспарт і зразумелыя імёны.",
  },
  {
    en: "Prompt engineering for slides: brief structure, constraints, style notes, and a checklist before you hit generate.",
    ru: "Промпт-инжиниринг для слайдов: структура брифа, ограничения, стиль и чеклист перед генерацией.",
    be: "Промпт-інжынірынг для слайдаў: структура брыфа, абмежаванні, стыль і чэкліст перад генерацыяй.",
  },
  {
    en: "Inclusive language quick guide: swaps that sound natural, what to avoid, and examples for social posts.",
    ru: "Короткий гид по инклюзивному языку: естественные замены, чего избегать и примеры для постов.",
    be: "Кароткі гід па інклюзіўнай мове: натуральныя замены, чаго пазбягаць і прыклады для постаў.",
  },
];

function localeKey(locale: string): AppLocale {
  return isAppLocale(locale) ? locale : "ru";
}

/** Full topic strings for rotating placeholder + Tab autocomplete. */
export function listPromptPlaceholderTopics(locale: string): string[] {
  const key = localeKey(locale);
  const fromStarters = STARTER_TOPICS.map((item) => item[key].topic);
  const fromExtra = EXTRA_TOPICS.map((item) => item[key]);
  return [...fromStarters, ...fromExtra];
}

export function findPromptTopicContinuation(
  query: string,
  locale: string,
  preferIndex = 0,
): string | null {
  if (query.trim().length < 2) return null;
  const lower = query.toLowerCase();
  const topics = listPromptPlaceholderTopics(locale);
  const n = topics.length;
  if (n === 0) return null;
  const start = ((preferIndex % n) + n) % n;
  for (let i = 0; i < n; i++) {
    const candidate = topics[(start + i) % n]!;
    if (
      candidate.toLowerCase().startsWith(lower) &&
      candidate.length > query.length
    ) {
      return candidate;
    }
  }
  return null;
}
