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
 */
export const PROMPT_SKILL_SUGGESTIONS: readonly PromptSkillSuggestion[] = [
  // sell
  {
    id: "sell-launch-1",
    skillId: "launch",
    groupId: "sell",
    en: "Launch my new offer with a six-slide carousel: hook, who it is for, proof, details, price, CTA",
    ru: "Запусти мой новый оффер каруселью из шести слайдов: хук, для кого, доказательство, детали, цена, CTA",
    be: "Запусці мой новы афер каруселлю з шасці слайдаў: хук, для каго, доказ, дэталі, цана, CTA",
  },
  {
    id: "sell-launch-2",
    skillId: "launch",
    groupId: "sell",
    en: "Tease a soft launch for waitlist signups: promise, sneak peek, early-bird perk, open date",
    ru: "Тизер мягкого запуска для waitlist: обещание, sneak peek, бонус early-bird, дата открытия",
    be: "Цізер мяккага запуску для waitlist: абяцанне, sneak peek, бонус early-bird, дата адкрыцця",
  },
  {
    id: "sell-offer-1",
    skillId: "offer",
    groupId: "sell",
    en: "Turn my product's selling points into a short offer carousel people can save",
    ru: "Собери оффер-карусель из сильных сторон продукта, которую захочется сохранить",
    be: "Збяры афер-карусель з моцных бакоў прадукту, якую захочацца захаваць",
  },
  {
    id: "sell-offer-2",
    skillId: "offer",
    groupId: "sell",
    en: "Package a freelance service as a clear offer: pain, deliverable, timeline, price, next step",
    ru: "Оформи фриланс-услугу как понятный оффер: боль, результат, сроки, цена, следующий шаг",
    be: "Аформі фрыланс-паслугу як зразумелы афер: боль, вынік, тэрміны, цана, наступны крок",
  },
  {
    id: "sell-pricing-1",
    skillId: "pricing",
    groupId: "sell",
    en: "Explain three pricing tiers without sounding pushy — who each is for and what is included",
    ru: "Объясни три тарифа без давления: для кого каждый и что входит",
    be: "Тлумачы тры тарыфы без ціску: для каго кожны і што ўваходзіць",
  },
  {
    id: "sell-pricing-2",
    skillId: "pricing",
    groupId: "sell",
    en: "Show my rate card for 2026: ranges, what's in, what's out, who should walk away",
    ru: "Покажи мою вилку ставок на 2026: диапазоны, что входит, чего нет, кому лучше уйти",
    be: "Пакажы маю вілку ставак на 2026: дыяпазоны, што ўваходзіць, чаго няма, каму лепш сысці",
  },
  // teach
  {
    id: "teach-howto-1",
    skillId: "howto",
    groupId: "teach",
    en: "Teach beginners one workflow step by step — tools, first action, mistake to avoid, result",
    ru: "Научи новичков одному воркфлоу по шагам: инструменты, первое действие, ошибка, результат",
    be: "Навучы пачаткоўцаў аднаму воркфлоу па кроках: інструменты, першае дзеянне, памылка, вынік",
  },
  {
    id: "teach-howto-2",
    skillId: "howto",
    groupId: "teach",
    en: "Walk through setting up a content batch day from blank calendar to scheduled posts",
    ru: "Пройди день батчинга контента: от пустого календаря до запланированных постов",
    be: "Прайдзі дзень батчынгу кантэнту: ад пустога календара да запланаваных постаў",
  },
  {
    id: "teach-tips-1",
    skillId: "tips",
    groupId: "teach",
    en: "Seven tips for cleaner carousels — one tip per slide, end with a recap worth saving",
    ru: "Сем советов для чистых каруселей — по одному на слайд, в конце выжимка для сохранения",
    be: "Сем парад для чыстых каруселяў — па адным на слайд, у канцы выціска для захавання",
  },
  {
    id: "teach-tips-2",
    skillId: "tips",
    groupId: "teach",
    en: "Phone video tips for Reels: light, framing, audio, three-second hook, one edit rule",
    ru: "Советы по съёмке Reels с телефона: свет, кадр, звук, хук за три секунды, одно правило монтажа",
    be: "Парады па здымцы Reels з тэлефона: святло, кадр, гук, хук за тры секунды, адно правіла мантажу",
  },
  {
    id: "teach-checklist-1",
    skillId: "checklist",
    groupId: "teach",
    en: "A launch-day checklist people can screenshot: morning, publish, first hour, end of day",
    ru: "Чеклист дня запуска, который можно заскриншотить: утро, публикация, первый час, вечер",
    be: "Чэкліст дня запуску, які можна заскрыншоціць: раніца, публікацыя, першая гадзіна, вечар",
  },
  {
    id: "teach-checklist-2",
    skillId: "checklist",
    groupId: "teach",
    en: "Onboarding checklist for new clients: kickoff, access, first delivery, feedback loop",
    ru: "Онбординг-чеклист для новых клиентов: kickoff, доступы, первая сдача, цикл фидбека",
    be: "Онбордынг-чэкліст для новых кліентаў: kickoff, доступы, першая здача, цыкл фідбэка",
  },
  {
    id: "teach-framework-1",
    skillId: "framework",
    groupId: "teach",
    en: "Name a simple content framework, walk four stages, show how to apply it this week",
    ru: "Назови простой контент-фреймворк, пройди четыре этапа и покажи, как применить на этой неделе",
    be: "Назаві просты кантэнт-фрэймворк, прайдзі чатыры этапы і пакажы, як ужыць на гэтым тыдні",
  },
  {
    id: "teach-framework-2",
    skillId: "framework",
    groupId: "teach",
    en: "Explain a sales call framework: open, diagnose, demo, handle objections, close",
    ru: "Разложи фреймворк созвона по продаже: открытие, диагноз, демо, возражения, закрытие",
    be: "Разлажы фрэймворк размовы па продажы: адкрыццё, дыягназ, дэма, пярэчанні, закрыццё",
  },
  // engage
  {
    id: "engage-story-1",
    skillId: "story",
    groupId: "engage",
    en: "Tell a short case story: context, tension, what changed, the number, the lesson, a question",
    ru: "Расскажи короткий кейс: контекст, напряжение, что изменилось, цифра, урок, вопрос",
    be: "Раскажы кароткі кейс: кантэкст, напружанне, што змянілася, лічба, урок, пытанне",
  },
  {
    id: "engage-story-2",
    skillId: "story",
    groupId: "engage",
    en: "A founder weekly log people reply to: one win, one miss, one number, one ask",
    ru: "Недельный лог основателя, на который отвечают: победа, промах, цифра, просьба",
    be: "Тыднёвы лог заснавальніка, на які адказваюць: перамога, промах, лічба, просьба",
  },
  {
    id: "engage-comparison-1",
    skillId: "comparison",
    groupId: "engage",
    en: "Compare two approaches side by side and end with a clear recommendation for beginners",
    ru: "Сравни два подхода рядом и закончи ясной рекомендацией для новичков",
    be: "Параўнай два падыходы побач і скончы яснай рэкамендацыяй для пачаткоўцаў",
  },
  {
    id: "engage-comparison-2",
    skillId: "comparison",
    groupId: "engage",
    en: "Before / after of one habit: what broke, what fixed it, what stayed the same",
    ru: "До / после одной привычки: что ломалось, что починило, что осталось прежним",
    be: "Да / пасля адной звычкі: што ламалася, што пачыніла, што засталося ранейшым",
  },
  {
    id: "engage-myths-1",
    skillId: "myths",
    groupId: "engage",
    en: "Bust three reach myths creators still believe — and the habit that replaces each one",
    ru: "Развей три мифа про охват, в которые авторы всё ещё верят — и привычку вместо каждого",
    be: "Развей тры міфы пра ахоп, у якія аўтары ўсё яшчэ вераць — і звычку замест кожнага",
  },
  {
    id: "engage-myths-2",
    skillId: "myths",
    groupId: "engage",
    en: "Common pricing myths for freelancers, the truth behind each, and a practical takeaway",
    ru: "Частые мифы про ставки фрилансеров, правда за каждым и практичный вывод",
    be: "Частыя міфы пра стаўкі фрылансераў, праўда за кожным і практычны вывад",
  },
  // editorial
  {
    id: "editorial-1",
    skillId: "aesthetic",
    groupId: "editorial",
    en: "Design a calm cover set for my niche and audience — soft hook, quiet mid slides, gentle CTA",
    ru: "Собери спокойную обложку и слайды для моей ниши: мягкий хук, тихие средние, спокойный CTA",
    be: "Збяры спакойную вокладку і слайды для маёй нішы: мяккі хук, ціхія сярэднія, спакойны CTA",
  },
  {
    id: "editorial-2",
    skillId: "aesthetic",
    groupId: "editorial",
    en: "An aesthetic lifestyle carousel about morning focus — lowercase voice, spare layouts, soft close",
    ru: "Эстетичная lifestyle-карусель про утренний фокус: нижний регистр, воздух в макете, тихий финал",
    be: "Эстэтычная lifestyle-карусель пра ранішні фокус: ніжні рэгістр, паветра ў макеце, ціхі фінал",
  },
  {
    id: "editorial-3",
    skillId: "aesthetic",
    groupId: "editorial",
    en: "Produce a 3:4 editorial set that feels like a lookbook tip series, not a hard sell",
    ru: "Сделай editorial-серию 3:4 в духе lookbook-советов, без жёсткой продажи",
    be: "Зрабі editorial-серыю 3:4 ў духу lookbook-парад, без жорсткага продажу",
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

export function groupIdForSkill(
  skillId: PromptSkillId | null | undefined,
): PromptSkillGroupId | null {
  if (!skillId) return null;
  const hit = PROMPT_SKILL_SUGGESTIONS.find((item) => item.skillId === skillId);
  return hit?.groupId ?? null;
}
