export const SOCIAL_LINKS = {
  threads:
    "https://www.threads.com/@deckva_by",
  telegram:
    "https://t.me/deckva",
  instagram:
    "https://www.instagram.com/deckva_by",
  /** Public support inbox — opens the user’s mail client. */
  email: "hello@deckva.by",
} as const;

export const CONTACT_MAILTO = `mailto:${SOCIAL_LINKS.email}?subject=${encodeURIComponent("Deckva support")}` as const;
