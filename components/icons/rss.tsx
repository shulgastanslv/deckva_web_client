import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="4.54" cy="15.46" r="1.66" fill="currentColor" stroke="none"/><path d="M3.24 9.74 A7.02 7.02 0 0 1 10.26 16.76 M3.24 3.24 A13.52 13.52 0 0 1 16.76 16.76"/>';
const o16 = '<circle cx="3.63" cy="12.36" r="1.33" fill="currentColor" stroke="none"/><path d="M2.59 7.79 A5.61 5.61 0 0 1 8.20 13.40 M2.59 2.59 A10.81 10.81 0 0 1 13.40 13.40"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Rss (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RssIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
