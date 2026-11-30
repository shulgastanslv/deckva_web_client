import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 10.30 C9.71 7.17 7.43 4.89 3.73 4.89 C3.73 8.31 6.29 10.30 10 10.30 Z"/><path d="M10 8.02 C10.28 4.60 12.85 2.32 16.27 2.32 C16.27 5.74 13.70 8.02 10 8.02 Z"/><path d="M10 18 L10 8.02 M5.15 18 L14.84 18"/>';
const s20 = '<path d="M10 10.30 C9.71 7.17 7.43 4.89 3.73 4.89 C3.73 8.31 6.29 10.30 10 10.30 Z" fill="currentColor"/><path d="M10 8.02 C10.28 4.60 12.85 2.32 16.27 2.32 C16.27 5.74 13.70 8.02 10 8.02 Z" fill="currentColor"/><path d="M10 18 L10 8.02 M5.15 18 L14.84 18"/>';
const o16 = '<path d="M8.25 8.59 C8.02 6.08 6.19 4.26 3.23 4.26 C3.23 6.99 5.28 8.59 8.25 8.59 Z"/><path d="M8.25 6.77 C8.47 4.03 10.53 2.21 13.26 2.21 C13.26 4.94 11.21 6.77 8.25 6.77 Z"/><path d="M8.25 14.75 L8.25 6.77 M4.37 14.75 L12.12 14.75"/>';
const s16 = '<path d="M8.25 8.59 C8.02 6.08 6.19 4.26 3.23 4.26 C3.23 6.99 5.28 8.59 8.25 8.59 Z" fill="currentColor"/><path d="M8.25 6.77 C8.47 4.03 10.53 2.21 13.26 2.21 C13.26 4.94 11.21 6.77 8.25 6.77 Z" fill="currentColor"/><path d="M8.25 14.75 L8.25 6.77 M4.37 14.75 L12.12 14.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Sprout (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SproutIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
