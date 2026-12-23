export type MockupItem = {
  id: string;
  label: string;
  src: string;
  thumb: string;
};

const FILES = [
  "apple_watch_10_42mm_aluminum_sport_band__black_portrait.webp",
  "imac_24__silver_landscape.webp",
  "ipad_a16__blue_landscape.webp",
  "ipad_air__gray_landscape.webp",
  "ipad_mini__starlight_portrait.webp",
  "ipad_pro_12.9__gray_landscape.webp",
  "ipad_pro_13_m4__silver_landscape.webp",
  "iphone-17-pro-silver.webp",
  "iphone_13__starnight_portrait.webp",
  "iphone_13_pro__blue_portrait.webp",
  "iphone_15__blue_portrait.webp",
  "iphone_15_pro__natural_titanium_portrait.webp",
  "iphone_15_pro_max__natural_titanium_portrait.webp",
  "iphone_16__pink_portrait.webp",
  "iphone_16_pro__natural_titanium_portrait.webp",
  "iphone_16_pro_max__natural_titanium_portrait.webp",
  "iphone_17__black_portrait.webp",
  "iphone_17_pro__deep_blue_portrait.webp",
  "iphone_17_pro_max__deep_blue_portrait.webp",
  "iphone_18_pro__burgundy_portrait.webp",
  "iphone_18_pro_max__burgundy_portrait.webp",
  "iphone_air__cloud_white_portrait.webp",
  "iphone_duo_closed__star_white_portrait.webp",
  "iphone_duo_open__star_white_landscape.webp",
  "macbook_air_13_gen_4__midnight_landscape.webp",
  "macbook_air_13_m5__sky_blue_landscape.webp",
  "macbook_air_15_m5__sky_blue_landscape.webp",
  "macbook_neo__citrus_landscape.webp",
  "pixel_7__hazel_portrait.webp",
  "pro_display_xdr__silver_landscape.webp",
  "studio_display__silver_landscape.webp",
] as const;

function labelOf(file: string): string {
  return file
    .replace(/\.webp$/i, "")
    .replace(/__/g, " · ")
    .replace(/_/g, " ")
    .replace(/-/g, " ");
}

function thumbOf(file: string): string {
  if (file.startsWith("iphone-17-pro-silver")) return `/mockups/${file}`;
  const device = file.split("__")[0];
  return `/mockups/thumbnails/${device}.webp`;
}

export const MOCKUP_CATALOG: MockupItem[] = FILES.map((file) => ({
  id: file.replace(/\.webp$/i, ""),
  label: labelOf(file),
  src: `/mockups/${file}`,
  thumb: thumbOf(file),
}));

export function mockupById(id: string): MockupItem | null {
  return MOCKUP_CATALOG.find((item) => item.id === id) ?? null;
}

export function mockupsFromUpstream(
  rows: Array<{ id: string; file: string; src: string; thumb: string }>,
): MockupItem[] {
  if (rows.length === 0) return MOCKUP_CATALOG;
  return rows.map((row) => ({
    id: row.id,
    label: labelOf(row.file),
    src: row.src.startsWith("/") ? row.src : `/mockups/${row.file}`,
    thumb: row.thumb.startsWith("/") ? row.thumb : `/mockups/${row.file}`,
  }));
}
