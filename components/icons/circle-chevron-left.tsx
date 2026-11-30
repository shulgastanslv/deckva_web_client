import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M11.37 6.41 L9.35 8.44 C8.49 9.30 8.49 10.69 9.35 11.56 L11.37 13.58"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M11.37 6.41 L9.35 8.44 C8.49 9.30 8.49 10.69 9.35 11.56 L11.37 13.58" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M9.10 5.13 L7.48 6.75 C6.79 7.44 6.79 8.55 7.48 9.24 L9.10 10.86"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M9.10 5.13 L7.48 6.75 C6.79 7.44 6.79 8.55 7.48 9.24 L9.10 10.86" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle chevron left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleChevronLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
