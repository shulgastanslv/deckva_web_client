import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M13.86 10 L7.01 10 M9.44 6.69 L7.62 8.51 C6.80 9.33 6.80 10.66 7.62 11.49 L9.44 13.31"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M13.86 10 L7.01 10 M9.44 6.69 L7.62 8.51 C6.80 9.33 6.80 10.66 7.62 11.49 L9.44 13.31" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8.25 A6.4 6.4 0 1 0 14.4 8.25 A6.4 6.4 0 1 0 1.6 8.25 Z"/><path d="M11.09 8.25 L5.60 8.25 M7.55 5.60 L6.10 7.05 C5.44 7.71 5.44 8.78 6.10 9.44 L7.55 10.89"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M11.09 8.25 L5.60 8.25 M7.55 5.60 L6.10 7.05 C5.44 7.71 5.44 8.78 6.10 9.44 L7.55 10.89" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8.25 A6.4 6.4 0 1 0 14.4 8.25 A6.4 6.4 0 1 0 1.6 8.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle arrow left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleArrowLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
