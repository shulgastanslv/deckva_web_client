import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M10 2 C6.57 5.14 6.57 14.85 10 18 C13.42 14.85 13.42 5.14 10 2"/><path d="M2 10 L18 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 2 C6.57 5.14 6.57 14.85 10 18 C13.42 14.85 13.42 5.14 10 2" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M2 10 L18 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8.25 A6.4 6.4 0 1 0 14.4 8.25 A6.4 6.4 0 1 0 1.6 8.25 Z"/><path d="M8 1.85 C5.26 4.36 5.26 12.13 8 14.65 C10.73 12.13 10.73 4.36 8 1.85"/><path d="M1.6 8.25 L14.4 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8 1.85 C5.26 4.36 5.26 12.13 8 14.65 C10.73 12.13 10.73 4.36 8 1.85" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M1.6 8.25 L14.4 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8.25 A6.4 6.4 0 1 0 14.4 8.25 A6.4 6.4 0 1 0 1.6 8.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Globe (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GlobeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
