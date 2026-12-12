import { isAppLocale, type AppLocale } from "@/lib/i18n/config";
import type {
  PromptSkillGroupId,
  PromptSkillId,
} from "@/lib/studio/prompt-skills";

export type PromptSkillSuggestion = {
  id: string;
  skillId: PromptSkillId;
  groupId: PromptSkillGroupId;
  en: string;
  ru: string;
  be: string;
};

/**
 * Suggested full topics shown when a skill is picked (Lovart-style panel).
 * Each topic is 3–4 sentences so the outline has enough substance.
 */
export const PROMPT_SKILL_SUGGESTIONS: readonly PromptSkillSuggestion[] = [
  // sell
  {
    id: "sell-launch-1",
    skillId: "launch",
    groupId: "sell",
    en: "Launch my new offer in a six-slide carousel. Open with a sharp hook, then who it is for and the proof. Cover the details and price without fluff. Close on one clear CTA people can act on today.",
    ru: "Запусти мой новый оффер каруселью из шести слайдов. Открой острым хуком, затем для кого это и доказательство. Раскрой детали и цену без воды. Закрой одним понятным CTA, который можно сделать сегодня.",
    be: "Запусці мой новы афер каруселлю з шасці слайдаў. Адкрый вострым хукам, потым для каго гэта і доказ. Раскрый дэталі і цану без вады. Закрый адным зразумелым CTA, які можна зрабіць сёння.",
  },
  {
    id: "sell-launch-2",
    skillId: "launch",
    groupId: "sell",
    en: "Tease a soft launch for waitlist signups. Promise the outcome, show a sneak peek, and name the early-bird perk. State the open date and why joining now matters. End with a calm invite to join the list.",
    ru: "Сделай тизер мягкого запуска для waitlist. Покажи обещание, sneak peek и бонус early-bird. Назови дату открытия и зачем записываться сейчас. Закончи спокойным приглашением в лист ожидания.",
    be: "Зрабі цізер мяккага запуску для waitlist. Пакажы абяцанне, sneak peek і бонус early-bird. Назаві дату адкрыцця і навошта запісвацца зараз. Скончы спакойным запрашэннем у ліст чакання.",
  },
  {
    id: "sell-offer-1",
    skillId: "offer",
    groupId: "sell",
    en: "Turn my product's selling points into a short offer carousel people can save. Name the pain, the fix, and what is included. Keep the tone useful, not pushy. Finish with price range and the next step.",
    ru: "Собери оффер-карусель из сильных сторон продукта, которую захочется сохранить. Назови боль, решение и что входит. Держи тон полезным, без давления. Закончи вилкой цены и следующим шагом.",
    be: "Збяры афер-карусель з моцных бакоў прадукту, якую захочацца захаваць. Назаві боль, рашэнне і што ўваходзіць. Трымай тон карысным, без ціску. Скончы вілкай цаны і наступным крокам.",
  },
  {
    id: "sell-offer-2",
    skillId: "offer",
    groupId: "sell",
    en: "Package a freelance service as a clear offer. State the pain, the deliverable, and the timeline. Add the price and who this is not for. Close with one low-friction next step.",
    ru: "Оформи фриланс-услугу как понятный оффер. Покажи боль, результат и сроки. Добавь цену и для кого это не подходит. Закрой одним лёгким следующим шагом.",
    be: "Аформі фрыланс-паслугу як зразумелы афер. Пакажы боль, вынік і тэрміны. Дадай цану і для каго гэта не падыходзіць. Закрый адным лёгкім наступным крокам.",
  },
  {
    id: "sell-pricing-1",
    skillId: "pricing",
    groupId: "sell",
    en: "Explain three pricing tiers without sounding pushy. Say who each tier is for and what is included. Call out what is out of scope. Help the reader choose in one slide.",
    ru: "Объясни три тарифа без давления. Скажи, для кого каждый и что входит. Отметь, чего нет в скоупе. Помоги выбрать на одном слайде.",
    be: "Тлумачы тры тарыфы без ціску. Скажы, для каго кожны і што ўваходзіць. Адзнач, чаго няма ў скоупе. Дапамажы выбраць на адным слайдзе.",
  },
  {
    id: "sell-pricing-2",
    skillId: "pricing",
    groupId: "sell",
    en: "Show my rate card for 2026. Give ranges, what is in, and what is out. Be honest about who should walk away. End with how to book a fit call.",
    ru: "Покажи мою вилку ставок на 2026. Дай диапазоны, что входит и чего нет. Честно скажи, кому лучше уйти. Закончи тем, как записаться на созвон.",
    be: "Пакажы маю вілку ставак на 2026. Дай дыяпазоны, што ўваходзіць і чаго няма. Шчыра скажы, каму лепш сысці. Скончы тым, як запісацца на размову.",
  },
  // teach
  {
    id: "teach-howto-1",
    skillId: "howto",
    groupId: "teach",
    en: "Teach beginners one workflow step by step. List the tools, the first action, and the mistake to avoid. Show what good looks like mid-way. Close with the result they should expect.",
    ru: "Научи новичков одному воркфлоу по шагам. Перечисли инструменты, первое действие и ошибку, которой стоит избежать. Покажи, как выглядит хороший результат посередине. Закрой ожидаемым итогом.",
    be: "Навучы пачаткоўцаў аднаму воркфлоу па кроках. Пералічы інструменты, першае дзеянне і памылку, якой варта пазбегнуць. Пакажы, як выглядае добры вынік пасярэдзіне. Закрый чаканым вынікам.",
  },
  {
    id: "teach-howto-2",
    skillId: "howto",
    groupId: "teach",
    en: "Walk through setting up a content batch day. Start from a blank calendar and end with scheduled posts. Name the blocks of time and what belongs in each. Finish with a checklist for tomorrow morning.",
    ru: "Пройди день батчинга контента. Начни с пустого календаря и закончи запланированными постами. Назови блоки времени и что в каждый входит. Закончи чеклистом на утро.",
    be: "Прайдзі дзень батчынгу кантэнту. Пачні з пустога календара і скончы запланаванымі пастамі. Назаві блокі часу і што ў кожны ўваходзіць. Скончы чэклістам на раніцу.",
  },
  {
    id: "teach-tips-1",
    skillId: "tips",
    groupId: "teach",
    en: "Give seven tips for cleaner carousels. Put one tip per slide and keep each concrete. Avoid vague advice — show what to do instead. End with a recap worth saving.",
    ru: "Дай семь советов для чистых каруселей. По одному на слайд, каждый конкретный. Без воды — покажи, что делать вместо привычной ошибки. В конце выжимка, которую сохранят.",
    be: "Дай сем парад для чыстых каруселяў. Па адным на слайд, кожная канкрэтная. Без вады — пакажы, што рабіць замест звыклай памылкі. У канцы выціска, якую захаваюць.",
  },
  {
    id: "teach-tips-2",
    skillId: "tips",
    groupId: "teach",
    en: "Share phone video tips for Reels. Cover light, framing, and audio in plain language. Add a three-second hook pattern and one edit rule. Close with a mini practice assignment.",
    ru: "Дай советы по съёмке Reels с телефона. Разбери свет, кадр и звук простым языком. Добавь хук за три секунды и одно правило монтажа. Закрой мини-заданием на практику.",
    be: "Дай парады па здымцы Reels з тэлефона. Разбяры святло, кадр і гук простай мовай. Дадай хук за тры секунды і адно правіла мантажу. Закрый міні-заданнем на практыку.",
  },
  {
    id: "teach-checklist-1",
    skillId: "checklist",
    groupId: "teach",
    en: "Build a launch-day checklist people can screenshot. Cover morning, publish, first hour, and end of day. Keep each item short and doable. Last slide should feel like “you are ready”.",
    ru: "Собери чеклист дня запуска, который можно заскриншотить. Утро, публикация, первый час и вечер. Каждый пункт короткий и выполнимый. Последний слайд — ощущение «ты готов».",
    be: "Збяры чэкліст дня запуску, які можна заскрыншоціць. Раніца, публікацыя, першая гадзіна і вечар. Кожны пункт кароткі і выканальны. Апошні слайд — адчуванне «ты гатовы».",
  },
  {
    id: "teach-checklist-2",
    skillId: "checklist",
    groupId: "teach",
    en: "Make an onboarding checklist for new clients. Include kickoff, access, first delivery, and the feedback loop. Spell out who owns each step. End with how success is measured in week one.",
    ru: "Сделай онбординг-чеклист для новых клиентов. Kickoff, доступы, первая сдача и цикл фидбека. Укажи, кто за что отвечает. Закончи тем, как меряем успех в первую неделю.",
    be: "Зрабі онбордынг-чэкліст для новых кліентаў. Kickoff, доступы, першая здача і цыкл фідбэка. Пазнач, хто за што адказвае. Скончы тым, як мернем поспех у першы тыдзень.",
  },
  {
    id: "teach-framework-1",
    skillId: "framework",
    groupId: "teach",
    en: "Name a simple content framework and walk four stages. Keep labels memorable and concrete. Show how to apply it this week with one example. Close with a prompt the reader can reuse.",
    ru: "Назови простой контент-фреймворк и пройди четыре этапа. Лейблы запоминаемые и конкретные. Покажи, как применить на этой неделе на одном примере. Закрой промптом, который можно переиспользовать.",
    be: "Назаві просты кантэнт-фрэймворк і прайдзі чатыры этапы. Лэйблы запамінальныя і канкрэтныя. Пакажы, як ужыць на гэтым тыдні на адным прыкладзе. Закрый промптам, які можна перавыкарыстаць.",
  },
  {
    id: "teach-framework-2",
    skillId: "framework",
    groupId: "teach",
    en: "Explain a sales call framework. Cover open, diagnose, demo, objections, and close. Give a sample line for each stage. End with the one mistake that kills most calls.",
    ru: "Разложи фреймворк созвона по продаже. Открытие, диагноз, демо, возражения и закрытие. Дай пример фразы на каждый этап. Закончи одной ошибкой, которая убивает большинство созвонов.",
    be: "Разлажы фрэймворк размовы па продажы. Адкрыццё, дыягназ, дэма, пярэчанні і закрыццё. Дай прыклад фразы на кожны этап. Скончы адной памылкай, якая забівае большасць размоў.",
  },
  // engage
  {
    id: "engage-story-1",
    skillId: "story",
    groupId: "engage",
    en: "Tell a short case story people finish. Set context, raise tension, and show what changed. Put one real number and the lesson on its own slide. End with a question that invites replies.",
    ru: "Расскажи короткий кейс, который дочитают. Контекст, напряжение и что изменилось. Вынеси одну реальную цифру и урок на отдельный слайд. Закончи вопросом, на который хочется ответить.",
    be: "Раскажы кароткі кейс, які дачытаюць. Кантэкст, напружанне і што змянілася. Вынесці адну рэальную лічбу і ўрок на асобны слайд. Скончы пытаннем, на якое хочацца адказаць.",
  },
  {
    id: "engage-story-2",
    skillId: "story",
    groupId: "engage",
    en: "Write a founder weekly log people reply to. One win, one miss, one number, one ask. Keep the voice honest and short. Invite a specific kind of reply in the last slide.",
    ru: "Напиши недельный лог основателя, на который отвечают. Победа, промах, цифра, просьба. Голос честный и короткий. В конце попроси конкретный тип ответа.",
    be: "Напішы тыднёвы лог заснавальніка, на які адказваюць. Перамога, промах, лічба, просьба. Голас шчыры і кароткі. У канцы папрасі канкрэтны тып адказу.",
  },
  {
    id: "engage-comparison-1",
    skillId: "comparison",
    groupId: "engage",
    en: "Compare two approaches side by side. Show when each wins and when each fails. Keep the layout scannable for beginners. End with one clear recommendation.",
    ru: "Сравни два подхода рядом. Когда побеждает каждый и где ломается. Сделай раскладку удобной для новичков. Закончи одной ясной рекомендацией.",
    be: "Параўнай два падыходы побач. Калі перамагае кожны і дзе ламаецца. Зрабі раскладку зручнай для пачаткоўцаў. Скончы адной яснай рэкамендацыяй.",
  },
  {
    id: "engage-comparison-2",
    skillId: "comparison",
    groupId: "engage",
    en: "Show a before / after of one habit. What broke, what fixed it, and what stayed the same. Keep screens or scenes concrete. Close with the smallest next step for the reader.",
    ru: "Покажи до / после одной привычки. Что ломалось, что починило и что осталось прежним. Сцены конкретные. Закрой самым маленьким следующим шагом для читателя.",
    be: "Пакажы да / пасля адной звычкі. Што ламалася, што пачыніла і што засталося ранейшым. Сцэны канкрэтныя. Закрый самым маленькім наступным крокам для чытача.",
  },
  {
    id: "engage-myths-1",
    skillId: "myths",
    groupId: "engage",
    en: "Bust three reach myths creators still believe. State the myth, the truth, and the habit that replaces it. Keep receipts light but credible. End with one practice to try this week.",
    ru: "Развей три мифа про охват, в которые авторы всё ещё верят. Миф, правда и привычка вместо него. Доказательства лёгкие, но убедительные. Закончи одной практикой на эту неделю.",
    be: "Развей тры міфы пра ахоп, у якія аўтары ўсё яшчэ вераць. Міф, праўда і звычка замест яго. Доказы лёгкія, але пераканаўчыя. Скончы адной практыкай на гэты тыдзень.",
  },
  {
    id: "engage-myths-2",
    skillId: "myths",
    groupId: "engage",
    en: "Cover common pricing myths for freelancers. Tell the truth behind each myth in plain words. Add a practical takeaway per slide. Close with a CTA to revisit their rate card.",
    ru: "Разбери частые мифы про ставки фрилансеров. Правда за каждым — простыми словами. Практичный вывод на слайд. Закрой призывом пересмотреть свою вилку.",
    be: "Разбяры частыя міфы пра стаўкі фрылансераў. Праўда за кожным — простымі словамі. Практычны вывад на слайд. Закрый заклікам перагледзець сваю вілку.",
  },
  // editorial
  {
    id: "editorial-1",
    skillId: "aesthetic",
    groupId: "editorial",
    en: "Design a calm cover set for my niche and audience. Soft hook on the cover, quiet mid slides, gentle CTA. Keep typography spare and spacing generous. Make it feel editorial, not salesy.",
    ru: "Собери спокойную обложку и слайды для моей ниши. Мягкий хук, тихие средние, спокойный CTA. Типографика сдержанная, воздуха много. Ощущение editorial, без продажи.",
    be: "Збяры спакойную вокладку і слайды для маёй нішы. Мяккі хук, ціхія сярэднія, спакойны CTA. Тыпаграфіка стрыманая, паветра шмат. Адчуванне editorial, без продажу.",
  },
  {
    id: "editorial-2",
    skillId: "aesthetic",
    groupId: "editorial",
    en: "Make an aesthetic lifestyle carousel about morning focus. Use a lowercase voice and spare layouts. Keep the story quiet and visual. Soft-close without a hard sell.",
    ru: "Сделай эстетичную lifestyle-карусель про утренний фокус. Нижний регистр и воздух в макете. История тихая и визуальная. Тихий финал без жёсткой продажи.",
    be: "Зрабі эстэтычную lifestyle-карусель пра ранішні фокус. Ніжні рэгістр і паветра ў макеце. Гісторыя ціхая і візуальная. Ціхі фінал без жорсткага продажу.",
  },
  {
    id: "editorial-3",
    skillId: "aesthetic",
    groupId: "editorial",
    en: "Produce a 3:4 editorial set that feels like a lookbook tip series. One tip or scene per slide, photo-led. Keep copy short and elegant. No hard sell — invite save and share instead.",
    ru: "Сделай editorial-серию 3:4 в духе lookbook-советов. Один совет или сцена на слайд, с упором на визуал. Текст короткий и элегантный. Без жёсткой продажи — пригласи сохранить и поделиться.",
    be: "Зрабі editorial-серыю 3:4 ў духу lookbook-парад. Адна парада або сцэна на слайд, з ухілам на візуал. Тэкст кароткі і элегантны. Без жорсткага продажу — запрасі захаваць і падзяліцца.",
  },
];

function localeKey(locale: string): AppLocale {
  return isAppLocale(locale) ? locale : "ru";
}

export function skillSuggestionText(
  item: PromptSkillSuggestion,
  locale: string,
): string {
  return item[localeKey(locale)];
}

export function listSkillSuggestions(options?: {
  groupId?: PromptSkillGroupId | null;
  skillId?: PromptSkillId | null;
}): PromptSkillSuggestion[] {
  const { groupId, skillId } = options ?? {};
  return PROMPT_SKILL_SUGGESTIONS.filter((item) => {
    if (skillId) return item.skillId === skillId;
    if (groupId) return item.groupId === groupId;
    return true;
  });
}

/** Fisher–Yates sample of up to `count` suggestions for the group. */
export function pickRandomSkillSuggestions(
  groupId: PromptSkillGroupId,
  count = 3,
): PromptSkillSuggestion[] {
  const pool = listSkillSuggestions({ groupId });
  if (pool.length <= count) return pool;
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy.slice(0, count);
}

export function groupIdForSkill(
  skillId: PromptSkillId | null | undefined,
): PromptSkillGroupId | null {
  if (!skillId) return null;
  const hit = PROMPT_SKILL_SUGGESTIONS.find((item) => item.skillId === skillId);
  return hit?.groupId ?? null;
}
