import { normalizeStyleKey } from "@/lib/studio/ai-style-label";
import type { LocalizedText, StyleLocale } from "@/lib/studio/styles";

export type StyleChipTheme = {
  id: string;
  title: LocalizedText;
  prompt: LocalizedText;
};

const ANGLES: Array<{ key: string; title: LocalizedText; prompt: LocalizedText }> =
  [
    {
      key: "playbook",
      title: { en: "Playbook", ru: "Плейбук", be: "Плэйбук" },
      prompt: {
        en: "Turn this into a practical playbook with steps people can follow today.",
        ru: "Собери практический плейбук с шагами, которые можно сделать сегодня.",
        be: "Зрабі практычны плэйбук з крокамі, якія можна зрабіць сёння.",
      },
    },
    {
      key: "myths",
      title: { en: "Myths vs facts", ru: "Мифы и факты", be: "Міфы і факты" },
      prompt: {
        en: "Contrast three common myths with the facts and a safer default.",
        ru: "Сравни три частых мифа с фактами и более безопасным дефолтом.",
        be: "Параўнай тры частыя міфы з фактамі і больш бяспечным дэфолтам.",
      },
    },
    {
      key: "checklist",
      title: { en: "Checklist", ru: "Чек-лист", be: "Чэк-ліст" },
      prompt: {
        en: "Make a screenshot-friendly checklist with one action per slide.",
        ru: "Сделай чек-лист для скрина: одно действие на слайд.",
        be: "Зрабі чэк-ліст для скрына: адно дзеянне на слайд.",
      },
    },
    {
      key: "mistakes",
      title: { en: "Mistakes", ru: "Ошибки", be: "Памылкі" },
      prompt: {
        en: "Show the usual mistakes, why they happen, and the fix.",
        ru: "Покажи типичные ошибки, почему они случаются и как исправить.",
        be: "Пакажы тыповыя памылкі, чаму яны здараюцца і як выправіць.",
      },
    },
    {
      key: "before-after",
      title: { en: "Before / after", ru: "До / после", be: "Да / пасля" },
      prompt: {
        en: "Show a before and after with the one change that mattered.",
        ru: "Покажи до и после и одно изменение, которое всё решило.",
        be: "Пакажы да і пасля і адну змену, якая ўсё вырашыла.",
      },
    },
    {
      key: "faq",
      title: { en: "FAQ", ru: "FAQ", be: "FAQ" },
      prompt: {
        en: "Answer the questions people actually ask, one per slide.",
        ru: "Ответь на вопросы, которые реально задают, по одному на слайд.",
        be: "Адкажы на пытанні, якія сапраўды задаюць, па адным на слайд.",
      },
    },
    {
      key: "story",
      title: { en: "Short story", ru: "Короткая история", be: "Кароткая гісторыя" },
      prompt: {
        en: "Tell a short story with a hook, turn, and takeaway.",
        ru: "Расскажи короткую историю: хук, поворот и вывод.",
        be: "Раскажы кароткую гісторыю: хук, паварот і выснову.",
      },
    },
    {
      key: "numbers",
      title: { en: "By the numbers", ru: "В цифрах", be: "У лічбах" },
      prompt: {
        en: "Lead with numbers, then explain what they mean in practice.",
        ru: "Начни с цифр и объясни, что они значат на практике.",
        be: "Пачні з лічбаў і растлумач, што яны значаць на практыцы.",
      },
    },
    {
      key: "howto",
      title: { en: "How to start", ru: "Как начать", be: "Як пачаць" },
      prompt: {
        en: "Explain how a beginner should start in the next 15 minutes.",
        ru: "Объясни, как новичку начать в ближайшие 15 минут.",
        be: "Растлумач, як пачаткоўцу пачаць у бліжэйшыя 15 хвілін.",
      },
    },
    {
      key: "compare",
      title: { en: "Compare options", ru: "Сравнить варианты", be: "Параўнаць варыянты" },
      prompt: {
        en: "Compare two or three options and say who each one is for.",
        ru: "Сравни два-три варианта и скажи, кому какой подходит.",
        be: "Параўнай два-тры варыянты і скажы, каму які падыходзіць.",
      },
    },
    {
      key: "script",
      title: { en: "Talk track", ru: "Скрипт", be: "Скрыпт" },
      prompt: {
        en: "Write a short talk track someone can say out loud.",
        ru: "Напиши короткий скрипт, который можно произнести вслух.",
        be: "Напішы кароткі скрыпт, які можна сказаць уголас.",
      },
    },
    {
      key: "audit",
      title: { en: "Quick audit", ru: "Быстрый аудит", be: "Хуткі аўдыт" },
      prompt: {
        en: "Run a quick audit: what to keep, cut, and try next.",
        ru: "Сделай быстрый аудит: что оставить, убрать и попробовать дальше.",
        be: "Зрабі хуткі аўдыт: што пакінуць, прыбраць і паспрабаваць далей.",
      },
    },
    {
      key: "hooks",
      title: { en: "Hooks", ru: "Хуки", be: "Хукі" },
      prompt: {
        en: "Open with strong hooks and keep each slide to one idea.",
        ru: "Начни с сильных хуков и держи одну мысль на слайд.",
        be: "Пачні з моцных хукаў і трымай адну думку на слайд.",
      },
    },
    {
      key: "offer",
      title: { en: "Offer", ru: "Оффер", be: "Офер" },
      prompt: {
        en: "Frame the topic as a clear offer with proof and a next step.",
        ru: "Собери тему как понятный оффер с доказательством и следующим шагом.",
        be: "Збяры тэму як зразумелы офер з доказам і наступным крокам.",
      },
    },
    {
      key: "recap",
      title: { en: "Recap", ru: "Итоги", be: "Вынікі" },
      prompt: {
        en: "Close with a recap people can save and reuse.",
        ru: "Закончи итогами, которые удобно сохранить и использовать снова.",
        be: "Скончы вынікамі, якія зручна захаваць і выкарыстаць зноў.",
      },
    },
  ];

export function themesForStyleChip(styleName: string | null | undefined): StyleChipTheme[] {
  const key = normalizeStyleKey(styleName ?? "base") || "base";
  return ANGLES.map((angle) => ({
    id: `${key}_${angle.key}`,
    title: {
      en: `${angle.title.en}`,
      ru: `${angle.title.ru}`,
      be: `${angle.title.be}`,
    },
    prompt: angle.prompt,
  }));
}

export function localizeChipTheme(
  theme: StyleChipTheme,
  locale: string,
  field: "title" | "prompt" = "title",
): string {
  const lang: StyleLocale =
    locale === "en" || locale === "be" ? locale : "ru";
  return theme[field][lang];
}

export function findChipTheme(
  styleName: string | null | undefined,
  themeId: string | null | undefined,
): StyleChipTheme | null {
  if (!themeId) return null;
  return themesForStyleChip(styleName).find((theme) => theme.id === themeId) ?? null;
}
