import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.14 2 L5.85 2 A1.10 1.10 0 0 1 7 3.06 L7 10.69 A3.31 3.31 0 0 0 13 10.69 L13 3.06 A1.10 1.10 0 0 1 14.14 2 L15.85 2 A1.10 1.10 0 0 1 17 3.06 L17 10.69 A7.17 7.17 0 0 1 3 10.69 L3 3.06 A1.10 1.10 0 0 1 4.14 2 Z"/><path d="M3 6 L7 6 M13 6 L17 6"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M1.34 6 L8.5 6 M11.5 6 L18.65 6" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.14 2 L5.85 2 A1.10 1.10 0 0 1 7 3.06 L7 10.69 A3.31 3.31 0 0 0 13 10.69 L13 3.06 A1.10 1.10 0 0 1 14.14 2 L15.85 2 A1.10 1.10 0 0 1 17 3.06 L17 10.69 A7.17 7.17 0 0 1 3 10.69 L3 3.06 A1.10 1.10 0 0 1 4.14 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.10 1.75 L4.39 1.75 A0.88 0.88 0 0 1 5.25 2.68 L5.25 9.00 A2.64 2.64 0 0 0 10.75 9.00 L10.75 2.68 A0.88 0.88 0 0 1 11.60 1.75 L12.89 1.75 A0.88 0.88 0 0 1 13.75 2.68 L13.75 9.00 A5.73 5.73 0 0 1 2.25 9.00 L2.25 2.68 A0.88 0.88 0 0 1 3.10 1.75 Z"/><path d="M2.25 5.25 L5.25 5.25 M10.75 5.25 L13.75 5.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.92 5.25 L6.62 5.25 M9.37 5.25 L15.07 5.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.10 1.75 L4.39 1.75 A0.88 0.88 0 0 1 5.25 2.68 L5.25 9.00 A2.64 2.64 0 0 0 10.75 9.00 L10.75 2.68 A0.88 0.88 0 0 1 11.60 1.75 L12.89 1.75 A0.88 0.88 0 0 1 13.75 2.68 L13.75 9.00 A5.73 5.73 0 0 1 2.25 9.00 L2.25 2.68 A0.88 0.88 0 0 1 3.10 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Magnet (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MagnetIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
