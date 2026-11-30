import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.26 2 L14.73 2 A1.6 1.6 0 0 1 16 3.6 L16 4.4 A1.6 1.6 0 0 1 14.73 6 L5.26 6 A1.6 1.6 0 0 1 4 4.4 L4 3.6 A1.6 1.6 0 0 1 5.26 2 Z"/><path d="M5 6 L5 15.6 A2.4 2.4 0 0 0 7.36 18 L12.63 18 A2.4 2.4 0 0 0 15 15.6 L15 6"/><path d="M10 9.73 L10 14.26 M7.76 12 L12.23 12"/>';
const s20 = '<path d="M5.26 2 L14.73 2 A1.6 1.6 0 0 1 16 3.6 L16 4.4 A1.6 1.6 0 0 1 14.73 6 L5.26 6 A1.6 1.6 0 0 1 4 4.4 L4 3.6 A1.6 1.6 0 0 1 5.26 2 Z" fill="currentColor"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 9.73 L10 14.26 M7.76 12 L12.23 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5 6 L5 15.6 A2.4 2.4 0 0 0 7.36 18 L12.63 18 A2.4 2.4 0 0 0 15 15.6 L15 6 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.98 1.75 L12.03 1.75 A1.28 1.28 0 0 1 13.25 2.95 L13.25 3.55 A1.28 1.28 0 0 1 12.03 4.75 L3.98 4.75 A1.28 1.28 0 0 1 2.75 3.55 L2.75 2.95 A1.28 1.28 0 0 1 3.98 1.75 Z"/><path d="M3.75 4.75 L3.75 12.45 A1.92 1.92 0 0 0 5.88 14.25 L10.35 14.25 A1.92 1.92 0 0 0 12.25 12.45 L12.25 4.75"/><path d="M8.25 7.86 L8.25 11.45 M6.23 9.75 L10.03 9.75"/>';
const s16 = '<path d="M3.98 1.75 L12.03 1.75 A1.28 1.28 0 0 1 13.25 2.95 L13.25 3.55 A1.28 1.28 0 0 1 12.03 4.75 L3.98 4.75 A1.28 1.28 0 0 1 2.75 3.55 L2.75 2.95 A1.28 1.28 0 0 1 3.98 1.75 Z" fill="currentColor"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 7.86 L8.25 11.45 M6.23 9.75 L10.03 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.75 4.75 L3.75 12.45 A1.92 1.92 0 0 0 5.88 14.25 L10.35 14.25 A1.92 1.92 0 0 0 12.25 12.45 L12.25 4.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Pill bottle (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PillBottleIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
