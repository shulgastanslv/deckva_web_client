import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.86 10.2 A8 8 0 1 0 18.22 10.2 A8 8 0 1 0 1.86 10.2 Z"/><path d="M1.90 9 L4.06 9 A1.93 1.93 0 0 0 6 7.06 L6 6.51 A1.93 1.93 0 0 1 8 4.58 L8.28 4.58 A1.93 1.93 0 0 0 10.5 2.65 L10.5 1.83 M18.20 11 L16.01 11 A1.93 1.93 0 0 0 14.08 12.93 L14.08 13.20 A1.93 1.93 0 0 1 12.15 15.13 A1.93 1.93 0 0 0 10 17.06 L10 18.44"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M1.90 9 L4.06 9 A1.93 1.93 0 0 0 6 7.06 L6 6.51 A1.93 1.93 0 0 1 8 4.58 L8.28 4.58 A1.93 1.93 0 0 0 10.5 2.65 L10.5 1.83 M18.20 11 L16.01 11 A1.93 1.93 0 0 0 14.08 12.93 L14.08 13.20 A1.93 1.93 0 0 1 12.15 15.13 A1.93 1.93 0 0 0 10 17.06 L10 18.44" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.86 10.2 A8 8 0 1 0 18.22 10.2 A8 8 0 1 0 1.86 10.2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.44 7.85 A6.4 6.4 0 1 0 14.42 7.85 A6.4 6.4 0 1 0 1.44 7.85 Z"/><path d="M1.47 7.25 L3.20 7.25 A1.54 1.54 0 0 0 4.75 5.70 L4.75 5.26 A1.54 1.54 0 0 1 6.25 3.71 L6.46 3.71 A1.54 1.54 0 0 0 8.25 2.17 L8.25 1.51 M14.41 8.25 L12.66 8.25 A1.54 1.54 0 0 0 11.11 9.79 L11.11 10.01 A1.54 1.54 0 0 1 9.57 11.56 A1.54 1.54 0 0 0 7.75 13.10 L7.75 14.20"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.47 7.25 L3.20 7.25 A1.54 1.54 0 0 0 4.75 5.70 L4.75 5.26 A1.54 1.54 0 0 1 6.25 3.71 L6.46 3.71 A1.54 1.54 0 0 0 8.25 2.17 L8.25 1.51 M14.41 8.25 L12.66 8.25 A1.54 1.54 0 0 0 11.11 9.79 L11.11 10.01 A1.54 1.54 0 0 1 9.57 11.56 A1.54 1.54 0 0 0 7.75 13.10 L7.75 14.20" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.44 7.85 A6.4 6.4 0 1 0 14.42 7.85 A6.4 6.4 0 1 0 1.44 7.85 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Earth (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function EarthIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
