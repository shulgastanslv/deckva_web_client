import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.52 7.26 A5.74 5.74 0 1 0 16.02 7.26 A5.74 5.74 0 1 0 4.52 7.26 Z"/><path d="M6.99 11.98 L6.10 16.19 A1.09 1.09 0 0 0 7.68 17.39 L9.63 16.35 A1.36 1.36 0 0 1 10.91 16.35 L12.86 17.39 A1.09 1.09 0 0 0 14.44 16.19 L13.55 11.98"/>';
const s20 = '<path d="M4.52 7.26 A5.74 5.74 0 1 0 16.02 7.26 A5.74 5.74 0 1 0 4.52 7.26 Z" fill="currentColor"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M4.52 7.26 A5.74 5.74 0 1 0 16.02 7.26 A5.74 5.74 0 1 0 4.52 7.26 Z" fill="#000" stroke="#000" stroke-width="4.25" stroke-linejoin="round"/></mask><g mask="url(#__ID__0)"><path d="M6.99 11.98 L6.10 16.19 A1.09 1.09 0 0 0 7.68 17.39 L9.63 16.35 A1.36 1.36 0 0 1 10.91 16.35 L12.86 17.39 A1.09 1.09 0 0 0 14.44 16.19 L13.55 11.98 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.62 5.81 A4.59 4.59 0 1 0 12.81 5.81 A4.59 4.59 0 1 0 3.62 5.81 Z"/><path d="M5.59 9.58 L4.88 12.95 A0.87 0.87 0 0 0 6.14 13.91 L7.70 13.08 A1.09 1.09 0 0 1 8.73 13.08 L10.28 13.91 A0.87 0.87 0 0 0 11.55 12.95 L10.84 9.58"/>';
const s16 = '<path d="M3.62 5.81 A4.59 4.59 0 1 0 12.81 5.81 A4.59 4.59 0 1 0 3.62 5.81 Z" fill="currentColor"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M3.62 5.81 A4.59 4.59 0 1 0 12.81 5.81 A4.59 4.59 0 1 0 3.62 5.81 Z" fill="#000" stroke="#000" stroke-width="4" stroke-linejoin="round"/></mask><g mask="url(#__ID__0)"><path d="M5.59 9.58 L4.88 12.95 A0.87 0.87 0 0 0 6.14 13.91 L7.70 13.08 A1.09 1.09 0 0 1 8.73 13.08 L10.28 13.91 A0.87 0.87 0 0 0 11.55 12.95 L10.84 9.58 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Award (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AwardIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
