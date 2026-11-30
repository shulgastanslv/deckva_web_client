import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.64 13.09 L13.09 2.64 A2.19 2.19 0 0 1 16.19 2.64 L17.35 3.80 A2.19 2.19 0 0 1 17.35 6.90 L6.90 17.35 A2.19 2.19 0 0 1 3.80 17.35 L2.64 16.19 A2.19 2.19 0 0 1 2.64 13.09 Z"/><path d="M3.80 11.93 L5.35 13.48 M6.51 9.22 L7.48 10.19 M9.22 6.51 L10.77 8.06 M11.93 3.80 L12.90 4.77"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2.44 10.58 L5.35 13.48 M5.16 7.87 L7.48 10.19 M7.87 5.16 L10.77 8.06 M10.58 2.44 L12.90 4.77" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.64 13.09 L13.09 2.64 A2.19 2.19 0 0 1 16.19 2.64 L17.35 3.80 A2.19 2.19 0 0 1 17.35 6.90 L6.90 17.35 A2.19 2.19 0 0 1 3.80 17.35 L2.64 16.19 A2.19 2.19 0 0 1 2.64 13.09 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.11 10.47 L10.47 2.11 A1.75 1.75 0 0 1 12.95 2.11 L13.88 3.04 A1.75 1.75 0 0 1 13.88 5.52 L5.52 13.88 A1.75 1.75 0 0 1 3.04 13.88 L2.11 12.95 A1.75 1.75 0 0 1 2.11 10.47 Z"/><path d="M3.04 9.54 L4.28 10.78 M5.21 7.38 L5.98 8.15 M7.38 5.21 L8.61 6.45 M9.54 3.04 L10.32 3.81"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.95 8.46 L4.28 10.78 M4.12 6.29 L5.98 8.15 M6.29 4.12 L8.61 6.45 M8.46 1.95 L10.32 3.81" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.11 10.47 L10.47 2.11 A1.75 1.75 0 0 1 12.95 2.11 L13.88 3.04 A1.75 1.75 0 0 1 13.88 5.52 L5.52 13.88 A1.75 1.75 0 0 1 3.04 13.88 L2.11 12.95 A1.75 1.75 0 0 1 2.11 10.47 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Ruler (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RulerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
