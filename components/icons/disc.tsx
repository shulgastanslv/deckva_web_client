import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><circle cx="10" cy="10" r="2.20"/><path d="M5.25 7.78 A5.24 5.24 0 0 1 9.09 4.83"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="10" r="2.48" fill="#000"/><path d="M5.25 7.78 A5.24 5.24 0 0 1 9.09 4.83" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><circle cx="8" cy="8" r="1.76"/><path d="M4.20 6.22 A4.19 4.19 0 0 1 7.27 3.86"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="8" cy="8" r="1.98" fill="#000"/><path d="M4.20 6.22 A4.19 4.19 0 0 1 7.27 3.86" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Disc (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DiscIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
