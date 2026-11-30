import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="5.31" r="3.31"/><path d="M6.41 18 L13.58 18 A2.75 2.75 0 0 0 16.34 15.24 C16.34 13.14 13.53 11.65 10 11.65 C6.46 11.65 3.65 13.14 3.65 15.24 A2.75 2.75 0 0 0 6.41 18 Z"/>';
const s20 = '<circle cx="10" cy="5.31" r="3.31" fill="currentColor"/><path d="M6.41 18 L13.58 18 A2.75 2.75 0 0 0 16.34 15.24 C16.34 13.14 13.53 11.65 10 11.65 C6.46 11.65 3.65 13.14 3.65 15.24 A2.75 2.75 0 0 0 6.41 18 Z" fill="currentColor"/>';
const o16 = '<circle cx="8" cy="4.59" r="2.64"/><path d="M5.13 14.75 L10.86 14.75 A2.20 2.20 0 0 0 13.07 12.54 C13.07 10.86 10.82 9.67 8 9.67 C5.17 9.67 2.92 10.86 2.92 12.54 A2.20 2.20 0 0 0 5.13 14.75 Z"/>';
const s16 = '<circle cx="8" cy="4.59" r="2.64" fill="currentColor"/><path d="M5.13 14.75 L10.86 14.75 A2.20 2.20 0 0 0 13.07 12.54 C13.07 10.86 10.82 9.67 8 9.67 C5.17 9.67 2.92 10.86 2.92 12.54 A2.20 2.20 0 0 0 5.13 14.75 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
