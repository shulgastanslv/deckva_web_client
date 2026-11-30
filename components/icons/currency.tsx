import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.58 10 A5.41 5.41 0 1 0 15.41 10 A5.41 5.41 0 1 0 4.58 10 Z"/><path d="M2.59 2.59 L6.12 6.12 M17.41 2.59 L13.87 6.12 M2.59 17.41 L6.12 13.87 M17.41 17.41 L13.87 13.87"/>';
const s20 = '<path d="M4.58 10 A5.41 5.41 0 1 0 15.41 10 A5.41 5.41 0 1 0 4.58 10 Z" fill="currentColor"/><path d="M2.59 2.59 L6.12 6.12 M17.41 2.59 L13.87 6.12 M2.59 17.41 L6.12 13.87 M17.41 17.41 L13.87 13.87"/>';
const o16 = '<path d="M3.66 8 A4.33 4.33 0 1 0 12.33 8 A4.33 4.33 0 1 0 3.66 8 Z"/><path d="M2.07 2.07 L4.89 4.89 M13.92 2.07 L11.10 4.89 M2.07 13.92 L4.89 11.10 M13.92 13.92 L11.10 11.10"/>';
const s16 = '<path d="M3.66 8 A4.33 4.33 0 1 0 12.33 8 A4.33 4.33 0 1 0 3.66 8 Z" fill="currentColor"/><path d="M2.07 2.07 L4.89 4.89 M13.92 2.07 L11.10 4.89 M2.07 13.92 L4.89 11.10 M13.92 13.92 L11.10 11.10"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Currency (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CurrencyIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
