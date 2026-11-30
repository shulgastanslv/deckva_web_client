import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.20 2 L13.79 2 A0.81 0.81 0 0 1 14.61 2.77 L14.88 7 A4.88 4.88 0 0 1 5.11 7 L5.39 2.77 A0.81 0.81 0 0 1 6.20 2 Z"/><path d="M5.11 7 L14.88 7 M10 11.82 L10 18 M6.20 18 L13.79 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M3.49 7 L16.50 7" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.20 2 L13.79 2 A0.81 0.81 0 0 1 14.61 2.77 L14.88 7 A4.88 4.88 0 0 1 5.11 7 L5.39 2.77 A0.81 0.81 0 0 1 6.20 2 Z" fill="currentColor"/></g><path d="M10 11.82 L10 18 M6.20 18 L13.79 18"/>';
const o16 = '<path d="M5.21 1.25 L11.28 1.25 A0.65 0.65 0 0 1 11.93 1.87 L12.15 5.25 A3.90 3.90 0 0 1 4.34 5.25 L4.56 1.87 A0.65 0.65 0 0 1 5.21 1.25 Z"/><path d="M4.34 5.25 L12.15 5.25 M8.25 9.20 L8.25 14.25 M5.21 14.25 L11.28 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M3.04 5.25 L13.45 5.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.21 1.25 L11.28 1.25 A0.65 0.65 0 0 1 11.93 1.87 L12.15 5.25 A3.90 3.90 0 0 1 4.34 5.25 L4.56 1.87 A0.65 0.65 0 0 1 5.21 1.25 Z" fill="currentColor"/></g><path d="M8.25 9.20 L8.25 14.25 M5.21 14.25 L11.28 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Wine (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
