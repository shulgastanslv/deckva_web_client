import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2 L10 2 A3.2 3.2 0 0 1 13 5.2 L13 7.86 A3.2 3.2 0 0 1 10 11.06 L10 11.06 A3.2 3.2 0 0 1 7 7.86 L7 5.2 A3.2 3.2 0 0 1 10 2 Z"/><path d="M3.8 8.93 A6.4 6.4 0 0 0 16.2 8.93 M10 15.33 L10 18"/>';
const s20 = '<path d="M10 2 L10 2 A3.2 3.2 0 0 1 13 5.2 L13 7.86 A3.2 3.2 0 0 1 10 11.06 L10 11.06 A3.2 3.2 0 0 1 7 7.86 L7 5.2 A3.2 3.2 0 0 1 10 2 Z" fill="currentColor"/><path d="M3.8 8.93 A6.4 6.4 0 0 0 16.2 8.93 M10 15.33 L10 18"/>';
const o16 = '<path d="M8.25 1.6 L8.25 1.6 A2.56 2.56 0 0 1 10.75 4.16 L10.75 6.29 A2.56 2.56 0 0 1 8.25 8.85 L8.25 8.85 A2.56 2.56 0 0 1 5.25 6.29 L5.25 4.16 A2.56 2.56 0 0 1 8.25 1.6 Z"/><path d="M2.69 7.14 A5.12 5.12 0 0 0 13.31 7.14 M8.25 12.26 L8.25 14.4"/>';
const s16 = '<path d="M8.25 1.6 L8.25 1.6 A2.56 2.56 0 0 1 10.75 4.16 L10.75 6.29 A2.56 2.56 0 0 1 8.25 8.85 L8.25 8.85 A2.56 2.56 0 0 1 5.25 6.29 L5.25 4.16 A2.56 2.56 0 0 1 8.25 1.6 Z" fill="currentColor"/><path d="M2.69 7.14 A5.12 5.12 0 0 0 13.31 7.14 M8.25 12.26 L8.25 14.4"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mic (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MicIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
