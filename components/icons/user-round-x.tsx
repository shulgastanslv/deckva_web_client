import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.68" cy="6.14" r="3.08"/><path d="M2.03 17.71 A5.65 4.88 0 0 1 13.34 17.71"/><path d="M14.11 6.14 L17.71 9.74 M17.71 6.14 L14.11 9.74"/>';
const s20 = '<circle cx="7.68" cy="6.14" r="3.08" fill="currentColor"/><path d="M2.03 17.71 A5.65 4.88 0 0 1 13.34 17.71 Z" fill="currentColor"/><path d="M14.11 6.14 L17.71 9.74 M17.71 6.14 L14.11 9.74"/>';
const o16 = '<circle cx="6.14" cy="4.91" r="2.46"/><path d="M1.62 14.16 A4.52 3.90 0 0 1 10.67 14.16"/><path d="M11.29 4.91 L14.16 7.79 M14.16 4.91 L11.29 7.79"/>';
const s16 = '<circle cx="6.14" cy="4.91" r="2.46" fill="currentColor"/><path d="M1.62 14.16 A4.52 3.90 0 0 1 10.67 14.16 Z" fill="currentColor"/><path d="M11.29 4.91 L14.16 7.79 M14.16 4.91 L11.29 7.79"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User round x (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserRoundXIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
