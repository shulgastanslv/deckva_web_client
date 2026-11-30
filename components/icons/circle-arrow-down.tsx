import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M10 6.13 L10 12.98 M6.69 10.55 L8.51 12.37 C9.33 13.19 10.66 13.19 11.49 12.37 L13.31 10.55"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 6.13 L10 12.98 M6.69 10.55 L8.51 12.37 C9.33 13.19 10.66 13.19 11.49 12.37 L13.31 10.55" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.85 8 A6.4 6.4 0 1 0 14.65 8 A6.4 6.4 0 1 0 1.85 8 Z"/><path d="M8.25 4.91 L8.25 10.39 M5.60 8.44 L7.05 9.89 C7.71 10.55 8.78 10.55 9.44 9.89 L10.89 8.44"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 4.91 L8.25 10.39 M5.60 8.44 L7.05 9.89 C7.71 10.55 8.78 10.55 9.44 9.89 L10.89 8.44" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.85 8 A6.4 6.4 0 1 0 14.65 8 A6.4 6.4 0 1 0 1.85 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle arrow down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleArrowDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
