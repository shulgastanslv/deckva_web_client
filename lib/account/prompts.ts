export const ACQUISITION_SOURCES = [
  "search",
  "friend",
  "telegram",
  "instagram",
  "youtube",
  "other",
  "skipped",
] as const;

export type AcquisitionSource = (typeof ACQUISITION_SOURCES)[number];

export const PRODUCT_RATING_AFTER = 2;
