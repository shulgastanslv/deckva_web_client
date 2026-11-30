import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M6.41 8.62 L8.44 10.64 C9.30 11.50 10.69 11.50 11.56 10.64 L13.58 8.62"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.41 8.62 L8.44 10.64 C9.30 11.50 10.69 11.50 11.56 10.64 L13.58 8.62" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M5.13 6.89 L6.75 8.51 C7.44 9.20 8.55 9.20 9.24 8.51 L10.86 6.89"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.13 6.89 L6.75 8.51 C7.44 9.20 8.55 9.20 9.24 8.51 L10.86 6.89" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle chevron down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleChevronDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
