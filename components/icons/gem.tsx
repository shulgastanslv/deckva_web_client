import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.32 2 L13.67 2 A1.35 1.35 0 0 1 14.73 2.5 L17.70 6.16 A1.35 1.35 0 0 1 17.68 7.84 L11.24 15.53 A1.62 1.62 0 0 1 8.75 15.53 L2.31 7.84 A1.35 1.35 0 0 1 2.29 6.16 L5.26 2.5 A1.35 1.35 0 0 1 6.32 2 Z"/><path d="M2.04 7 L17.95 7"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M0.25 7 L19.74 7" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.32 2 L13.67 2 A1.35 1.35 0 0 1 14.73 2.5 L17.70 6.16 A1.35 1.35 0 0 1 17.68 7.84 L11.24 15.53 A1.62 1.62 0 0 1 8.75 15.53 L2.31 7.84 A1.35 1.35 0 0 1 2.29 6.16 L5.26 2.5 A1.35 1.35 0 0 1 6.32 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.06 1.75 L10.94 1.75 A1.08 1.08 0 0 1 11.79 2.15 L14.16 5.07 A1.08 1.08 0 0 1 14.14 6.42 L8.99 12.57 A1.29 1.29 0 0 1 7.00 12.57 L1.85 6.42 A1.08 1.08 0 0 1 1.83 5.07 L4.21 2.15 A1.08 1.08 0 0 1 5.06 1.75 Z"/><path d="M1.63 5.75 L14.36 5.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.20 5.75 L15.79 5.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.06 1.75 L10.94 1.75 A1.08 1.08 0 0 1 11.79 2.15 L14.16 5.07 A1.08 1.08 0 0 1 14.14 6.42 L8.99 12.57 A1.29 1.29 0 0 1 7.00 12.57 L1.85 6.42 A1.08 1.08 0 0 1 1.83 5.07 L4.21 2.15 A1.08 1.08 0 0 1 5.06 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Gem (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GemIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
