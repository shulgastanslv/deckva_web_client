import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.66 9 L15.33 9 A2.66 2.66 0 0 1 18 11.57 L18 15.42 A2.66 2.66 0 0 1 15.33 18 L4.66 18 A2.66 2.66 0 0 1 2 15.42 L2 11.57 A2.66 2.66 0 0 1 4.66 9 Z"/><path d="M4.13 5 L15.86 5 M6.53 2 L13.46 2"/>';
const s20 = '<path d="M4.66 9 L15.33 9 A2.66 2.66 0 0 1 18 11.57 L18 15.42 A2.66 2.66 0 0 1 15.33 18 L4.66 18 A2.66 2.66 0 0 1 2 15.42 L2 11.57 A2.66 2.66 0 0 1 4.66 9 Z" fill="currentColor"/><path d="M4.13 5 L15.86 5 M6.53 2 L13.46 2"/>';
const o16 = '<path d="M3.83 6.75 L12.16 6.75 A2.13 2.13 0 0 1 14.25 8.89 L14.25 12.10 A2.13 2.13 0 0 1 12.16 14.25 L3.83 14.25 A2.13 2.13 0 0 1 1.75 12.10 L1.75 8.89 A2.13 2.13 0 0 1 3.83 6.75 Z"/><path d="M3.41 4.25 L12.58 4.25 M5.29 1.75 L10.70 1.75"/>';
const s16 = '<path d="M3.83 6.75 L12.16 6.75 A2.13 2.13 0 0 1 14.25 8.89 L14.25 12.10 A2.13 2.13 0 0 1 12.16 14.25 L3.83 14.25 A2.13 2.13 0 0 1 1.75 12.10 L1.75 8.89 A2.13 2.13 0 0 1 3.83 6.75 Z" fill="currentColor"/><path d="M3.41 4.25 L12.58 4.25 M5.29 1.75 L10.70 1.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Gallery vertical end (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GalleryVerticalEndIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
