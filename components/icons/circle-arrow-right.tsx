import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M6.13 10 L12.98 10 M10.55 6.69 L12.37 8.51 C13.19 9.33 13.19 10.66 12.37 11.49 L10.55 13.31"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.13 10 L12.98 10 M10.55 6.69 L12.37 8.51 C13.19 9.33 13.19 10.66 12.37 11.49 L10.55 13.31" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8.25 A6.4 6.4 0 1 0 14.4 8.25 A6.4 6.4 0 1 0 1.6 8.25 Z"/><path d="M4.91 8.25 L10.39 8.25 M8.44 5.60 L9.89 7.05 C10.55 7.71 10.55 8.78 9.89 9.44 L8.44 10.89"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.91 8.25 L10.39 8.25 M8.44 5.60 L9.89 7.05 C10.55 7.71 10.55 8.78 9.89 9.44 L8.44 10.89" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8.25 A6.4 6.4 0 1 0 14.4 8.25 A6.4 6.4 0 1 0 1.6 8.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle arrow right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleArrowRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
