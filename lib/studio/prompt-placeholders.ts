const topics = {
  ru: [
    "Как ИИ меняет работу дизайнеров",
    "Открытие кофейни у моря",
    "История бренда от первой идеи до запуска",
    "Пять идей для семейного путешествия",
    "Новая коллекция керамики ручной работы",
  ],
  be: [
    "Як ШІ змяняе працу дызайнераў",
    "Адкрыццё кавярні каля мора",
    "Гісторыя брэнда ад першай ідэі да запуску",
    "Пяць ідэй для сямейнага падарожжа",
    "Новая калекцыя керамікі ручной працы",
  ],
  en: [
    "How AI is changing designers’ work",
    "Opening a seaside coffee shop",
    "A brand’s journey from first idea to launch",
    "Five ideas for a family trip",
    "A new collection of handmade ceramics",
  ],
};

export function promptPlaceholders(locale: string) {
  return topics[locale === "en" || locale === "be" ? locale : "ru"];
}

export function shufflePlaceholderTitles(titles: string[]): string[] {
  const next = [...titles];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}
