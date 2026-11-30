import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.39 C12.99 5.69 16.03 9.21 16.03 12.36 A6.03 6.03 0 0 1 3.96 12.36 C3.96 9.21 7.01 5.69 10 2.39 Z"/><path d="M7.11 12.62 A2.88 2.88 0 0 0 9.73 15.35"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.11 12.62 A2.88 2.88 0 0 0 9.73 15.35" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 2.39 C12.99 5.69 16.03 9.21 16.03 12.36 A6.03 6.03 0 0 1 3.96 12.36 C3.96 9.21 7.01 5.69 10 2.39 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8 1.91 C10.39 4.55 12.82 7.37 12.82 9.88 A4.82 4.82 0 0 1 3.17 9.88 C3.17 7.37 5.60 4.55 8 1.91 Z"/><path d="M5.69 10.09 A2.30 2.30 0 0 0 7.79 12.28"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.69 10.09 A2.30 2.30 0 0 0 7.79 12.28" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8 1.91 C10.39 4.55 12.82 7.37 12.82 9.88 A4.82 4.82 0 0 1 3.17 9.88 C3.17 7.37 5.60 4.55 8 1.91 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Droplet (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DropletIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
