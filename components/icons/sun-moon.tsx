import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="10" r="4.26"/><path d="M10 5.73 A4.26 4.26 0 0 0 10 14.26 Z" fill="currentColor" stroke="none"/><path d="M10 3.86 L10 2 M14.33 5.66 L15.65 4.34 M16.13 10 L18 10 M14.33 14.33 L15.65 15.65 M10 16.13 L10 18"/>';
const s20 = '<circle cx="10" cy="10" r="4.26" fill="currentColor"/><path d="M10 3.86 L10 2 M14.33 5.66 L15.65 4.34 M16.13 10 L18 10 M14.33 14.33 L15.65 15.65 M10 16.13 L10 18"/>';
const o16 = '<circle cx="8.25" cy="8.25" r="3.41"/><path d="M8.25 4.83 A3.41 3.41 0 0 0 8.25 11.66 Z" fill="currentColor" stroke="none"/><path d="M8.25 3.34 L8.25 1.85 M11.72 4.78 L12.77 3.72 M13.15 8.25 L14.65 8.25 M11.72 11.72 L12.77 12.77 M8.25 13.15 L8.25 14.65"/>';
const s16 = '<circle cx="8.25" cy="8.25" r="3.41" fill="currentColor"/><path d="M8.25 3.34 L8.25 1.85 M11.72 4.78 L12.77 3.72 M13.15 8.25 L14.65 8.25 M11.72 11.72 L12.77 12.77 M8.25 13.15 L8.25 14.65"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Sun moon (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SunMoonIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
