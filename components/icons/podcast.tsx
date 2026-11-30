import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="9.48" r="2.06"/><path d="M10 11.54 L10 17.73"/><path d="M6.24 12.63 A4.90 4.90 0 1 1 13.75 12.63 M3.66 13.92 A7.73 7.73 0 1 1 16.33 13.92"/>';
const s20 = '<circle cx="10" cy="9.48" r="2.06" fill="currentColor"/><path d="M10 11.54 L10 17.73"/><path d="M6.24 12.63 A4.90 4.90 0 1 1 13.75 12.63 M3.66 13.92 A7.73 7.73 0 1 1 16.33 13.92"/>';
const o16 = '<circle cx="8.25" cy="7.58" r="1.65"/><path d="M8.25 9.23 L8.25 14.19"/><path d="M5.24 10.10 A3.92 3.92 0 1 1 11.25 10.10 M3.18 11.13 A6.19 6.19 0 1 1 13.31 11.13"/>';
const s16 = '<circle cx="8.25" cy="7.58" r="1.65" fill="currentColor"/><path d="M8.25 9.23 L8.25 14.19"/><path d="M5.24 10.10 A3.92 3.92 0 1 1 11.25 10.10 M3.18 11.13 A6.19 6.19 0 1 1 13.31 11.13"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Podcast (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PodcastIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
