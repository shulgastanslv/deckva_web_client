import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.07 10.92 L10.92 4.07 A3.13 3.13 0 0 1 15.35 4.07 L15.35 4.07 A3.13 3.13 0 0 1 15.35 8.50 L8.50 15.35 A3.13 3.13 0 0 1 4.07 15.35 L4.07 15.35 A3.13 3.13 0 0 1 4.07 10.92 Z"/><path d="M7.49 7.49 L11.93 11.93"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.08 6.08 L13.34 13.34" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.07 10.92 L10.92 4.07 A3.13 3.13 0 0 1 15.35 4.07 L15.35 4.07 A3.13 3.13 0 0 1 15.35 8.50 L8.50 15.35 A3.13 3.13 0 0 1 4.07 15.35 L4.07 15.35 A3.13 3.13 0 0 1 4.07 10.92 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.25 8.74 L8.74 3.25 A2.50 2.50 0 0 1 12.28 3.25 L12.28 3.25 A2.50 2.50 0 0 1 12.28 6.80 L6.80 12.28 A2.50 2.50 0 0 1 3.25 12.28 L3.25 12.28 A2.50 2.50 0 0 1 3.25 8.74 Z"/><path d="M5.99 5.99 L9.54 9.54"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.87 4.87 L10.67 10.67" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.25 8.74 L8.74 3.25 A2.50 2.50 0 0 1 12.28 3.25 L12.28 3.25 A2.50 2.50 0 0 1 12.28 6.80 L6.80 12.28 A2.50 2.50 0 0 1 3.25 12.28 L3.25 12.28 A2.50 2.50 0 0 1 3.25 8.74 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Pill (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PillIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
