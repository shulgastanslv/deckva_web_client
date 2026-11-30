import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.06 11.06 A6.93 6.93 0 1 0 16.93 11.06 A6.93 6.93 0 1 0 3.06 11.06 Z"/><path d="M10 4.13 L10 2 M8.13 2 L11.86 2"/><path d="M10 11.06 L12.66 8.4"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 11.06 L12.66 8.4" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.06 11.06 A6.93 6.93 0 1 0 16.93 11.06 A6.93 6.93 0 1 0 3.06 11.06 Z" fill="currentColor"/></g><path d="M10 4.13 L10 2 M8.13 2 L11.86 2"/>';
const o16 = '<path d="M2.70 9.00 A5.54 5.54 0 1 0 13.79 9.00 A5.54 5.54 0 1 0 2.70 9.00 Z"/><path d="M8.25 3.45 L8.25 1.75 M6.75 1.75 L9.74 1.75"/><path d="M8.25 9.00 L10.38 6.87"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 9.00 L10.38 6.87" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.70 9.00 A5.54 5.54 0 1 0 13.79 9.00 A5.54 5.54 0 1 0 2.70 9.00 Z" fill="currentColor"/></g><path d="M8.25 3.45 L8.25 1.75 M6.75 1.75 L9.74 1.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Timer (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TimerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
