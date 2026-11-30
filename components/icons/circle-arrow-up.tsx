import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M10 13.86 L10 7.01 M6.69 9.44 L8.51 7.62 C9.33 6.80 10.66 6.80 11.49 7.62 L13.31 9.44"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 13.86 L10 7.01 M6.69 9.44 L8.51 7.62 C9.33 6.80 10.66 6.80 11.49 7.62 L13.31 9.44" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.85 8 A6.4 6.4 0 1 0 14.65 8 A6.4 6.4 0 1 0 1.85 8 Z"/><path d="M8.25 11.09 L8.25 5.60 M5.60 7.55 L7.05 6.10 C7.71 5.44 8.78 5.44 9.44 6.10 L10.89 7.55"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 11.09 L8.25 5.60 M5.60 7.55 L7.05 6.10 C7.71 5.44 8.78 5.44 9.44 6.10 L10.89 7.55" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.85 8 A6.4 6.4 0 1 0 14.65 8 A6.4 6.4 0 1 0 1.85 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle arrow up (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleArrowUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
