import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M8.62 6.41 L10.64 8.44 C11.50 9.30 11.50 10.69 10.64 11.56 L8.62 13.58"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.62 6.41 L10.64 8.44 C11.50 9.30 11.50 10.69 10.64 11.56 L8.62 13.58" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M6.89 5.13 L8.51 6.75 C9.20 7.44 9.20 8.55 8.51 9.24 L6.89 10.86"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.89 5.13 L8.51 6.75 C9.20 7.44 9.20 8.55 8.51 9.24 L6.89 10.86" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle chevron right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleChevronRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
