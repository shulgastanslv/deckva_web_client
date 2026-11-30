import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.60 4.22 A2.39 2.39 0 0 1 12.39 4.22 A2.39 2.39 0 0 1 15.77 7.60 A2.39 2.39 0 0 1 15.77 12.39 A2.39 2.39 0 0 1 12.39 15.77 A2.39 2.39 0 0 1 7.60 15.77 A2.39 2.39 0 0 1 4.22 12.39 A2.39 2.39 0 0 1 4.22 7.60 A2.39 2.39 0 0 1 7.60 4.22 Z"/><circle cx="10" cy="10" r="2.66" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.26 10 A3.73 3.73 0 1 0 13.73 10 A3.73 3.73 0 1 0 6.26 10 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.60 4.22 A2.39 2.39 0 0 1 12.39 4.22 A2.39 2.39 0 0 1 15.77 7.60 A2.39 2.39 0 0 1 15.77 12.39 A2.39 2.39 0 0 1 12.39 15.77 A2.39 2.39 0 0 1 7.60 15.77 A2.39 2.39 0 0 1 4.22 12.39 A2.39 2.39 0 0 1 4.22 7.60 A2.39 2.39 0 0 1 7.60 4.22 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.08 3.37 A1.91 1.91 0 0 1 9.91 3.37 A1.91 1.91 0 0 1 12.62 6.08 A1.91 1.91 0 0 1 12.62 9.91 A1.91 1.91 0 0 1 9.91 12.62 A1.91 1.91 0 0 1 6.08 12.62 A1.91 1.91 0 0 1 3.37 9.91 A1.91 1.91 0 0 1 3.37 6.08 A1.91 1.91 0 0 1 6.08 3.37 Z"/><circle cx="8" cy="8" r="2.13" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.01 8 A2.98 2.98 0 1 0 10.98 8 A2.98 2.98 0 1 0 5.01 8 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.08 3.37 A1.91 1.91 0 0 1 9.91 3.37 A1.91 1.91 0 0 1 12.62 6.08 A1.91 1.91 0 0 1 12.62 9.91 A1.91 1.91 0 0 1 9.91 12.62 A1.91 1.91 0 0 1 6.08 12.62 A1.91 1.91 0 0 1 3.37 9.91 A1.91 1.91 0 0 1 3.37 6.08 A1.91 1.91 0 0 1 6.08 3.37 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Flower (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FlowerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
