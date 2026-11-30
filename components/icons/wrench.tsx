import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.04 14.13 L8.99 8.18 A4.84 4.84 -45 0 1 15.41 2.01 L14.13 3.28 A1.82 1.82 -45 0 0 16.71 5.86 L17.99 4.59 A4.84 4.84 -45 0 1 11.81 11.00 L5.86 16.95 A1.99 1.99 -45 0 1 3.04 14.13 Z"/>';
const s20 = '<path d="M3.04 14.13 L8.99 8.18 A4.84 4.84 -45 0 1 15.41 2.01 L14.13 3.28 A1.82 1.82 -45 0 0 16.71 5.86 L17.99 4.59 A4.84 4.84 -45 0 1 11.81 11.00 L5.86 16.95 A1.99 1.99 -45 0 1 3.04 14.13 Z" fill="currentColor"/>';
const o16 = '<path d="M2.43 11.30 L7.19 6.54 A3.87 3.87 -45 0 1 12.32 1.60 L11.30 2.63 A1.45 1.45 -45 0 0 13.36 4.69 L14.39 3.67 A3.87 3.87 -45 0 1 9.45 8.80 L4.69 13.56 A1.59 1.59 -45 0 1 2.43 11.30 Z"/>';
const s16 = '<path d="M2.43 11.30 L7.19 6.54 A3.87 3.87 -45 0 1 12.32 1.60 L11.30 2.63 A1.45 1.45 -45 0 0 13.36 4.69 L14.39 3.67 A3.87 3.87 -45 0 1 9.45 8.80 L4.69 13.56 A1.59 1.59 -45 0 1 2.43 11.30 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Wrench (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WrenchIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
