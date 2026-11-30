import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.43 11.69 L10.48 5.64 A0.85 0.85 0 0 1 11.69 5.64 L14.35 8.30 A0.85 0.85 0 0 1 14.35 9.51 L8.30 15.56 A1.14 1.14 0 0 1 6.69 15.56 L4.43 13.30 A1.14 1.14 0 0 1 4.43 11.69 Z"/><path d="M7.05 9.07 L8.67 10.68"/><path d="M2.34 17.65 L5.56 14.43 M10 3.95 L16.04 10 M13.02 6.97 L15.84 4.15 M14.03 2.34 L17.65 5.96"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.76 7.78 L8.67 10.68" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.43 11.69 L10.48 5.64 A0.85 0.85 0 0 1 11.69 5.64 L14.35 8.30 A0.85 0.85 0 0 1 14.35 9.51 L8.30 15.56 A1.14 1.14 0 0 1 6.69 15.56 L4.43 13.30 A1.14 1.14 0 0 1 4.43 11.69 Z" fill="currentColor"/></g><path d="M2.34 17.65 L5.56 14.43 M10 3.95 L16.04 10 M13.02 6.97 L15.84 4.15 M14.03 2.34 L17.65 5.96"/>';
const o16 = '<path d="M3.55 9.35 L8.38 4.51 A0.68 0.68 0 0 1 9.35 4.51 L11.48 6.64 A0.68 0.68 0 0 1 11.48 7.61 L6.64 12.45 A0.91 0.91 0 0 1 5.35 12.45 L3.55 10.64 A0.91 0.91 0 0 1 3.55 9.35 Z"/><path d="M5.64 7.25 L6.93 8.54"/><path d="M1.87 14.12 L4.45 11.54 M8 3.16 L12.83 8 M10.41 5.58 L12.67 3.32 M11.22 1.87 L14.12 4.77"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.61 6.22 L6.93 8.54" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.55 9.35 L8.38 4.51 A0.68 0.68 0 0 1 9.35 4.51 L11.48 6.64 A0.68 0.68 0 0 1 11.48 7.61 L6.64 12.45 A0.91 0.91 0 0 1 5.35 12.45 L3.55 10.64 A0.91 0.91 0 0 1 3.55 9.35 Z" fill="currentColor"/></g><path d="M1.87 14.12 L4.45 11.54 M8 3.16 L12.83 8 M10.41 5.58 L12.67 3.32 M11.22 1.87 L14.12 4.77"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Syringe (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SyringeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
