import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.06 10.8 A6.93 6.93 0 1 0 16.93 10.8 A6.93 6.93 0 1 0 3.06 10.8 Z"/><path d="M10 7.6 L10 9.66 C10 10.37 10.36 11.02 10.96 11.40 L12.13 12.13"/><path d="M2 4.4 L4.4 2 M18 4.4 L15.6 2"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 7.6 L10 9.66 C10 10.37 10.36 11.02 10.96 11.40 L12.13 12.13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.06 10.8 A6.93 6.93 0 1 0 16.93 10.8 A6.93 6.93 0 1 0 3.06 10.8 Z" fill="currentColor"/></g><path d="M2 4.4 L4.4 2 M18 4.4 L15.6 2"/>';
const o16 = '<path d="M2.70 8.64 A5.54 5.54 0 1 0 13.79 8.64 A5.54 5.54 0 1 0 2.70 8.64 Z"/><path d="M8.25 6.08 L8.25 7.73 C8.25 8.29 8.54 8.82 9.01 9.12 L9.95 9.70"/><path d="M1.85 3.52 L3.77 1.6 M14.65 3.52 L12.73 1.6"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 6.08 L8.25 7.73 C8.25 8.29 8.54 8.82 9.01 9.12 L9.95 9.70" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.70 8.64 A5.54 5.54 0 1 0 13.79 8.64 A5.54 5.54 0 1 0 2.70 8.64 Z" fill="currentColor"/></g><path d="M1.85 3.52 L3.77 1.6 M14.65 3.52 L12.73 1.6"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Alarm clock (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AlarmClockIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
