import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10.51 16 L5.04 16 A1.04 1.04 0 0 1 4 15.07 L4 10.13 A2.08 2.08 0 0 1 4.62 8.67 L9.57 3.72 A5.21 5.21 0 0 1 16.92 11.07 L11.97 15.67 A2.08 2.08 0 0 1 10.51 16 Z"/><path d="M13.64 6.74 L2.17 17.82"/><path d="M14.68 13 L7.90 13"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M13.64 6.74 L4 16" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M14.68 13 L7.90 13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10.51 16 L5.04 16 A1.04 1.04 0 0 1 4 15.07 L4 10.13 A2.08 2.08 0 0 1 4.62 8.67 L9.57 3.72 A5.21 5.21 0 0 1 16.92 11.07 L11.97 15.67 A2.08 2.08 0 0 1 10.51 16 Z" fill="currentColor"/></g><path d="M4 16 L2.17 17.82"/>';
const o16 = '<path d="M8.46 12.75 L4.08 12.75 A0.83 0.83 0 0 1 3.25 11.98 L3.25 7.95 A1.66 1.66 0 0 1 3.75 6.78 L7.71 2.82 A4.17 4.17 0 0 1 13.59 8.70 L9.63 12.48 A1.66 1.66 0 0 1 8.46 12.75 Z"/><path d="M10.96 5.24 L1.79 14.20"/><path d="M11.79 10.25 L6.37 10.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M10.96 5.24 L3.25 12.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M11.79 10.25 L6.37 10.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.46 12.75 L4.08 12.75 A0.83 0.83 0 0 1 3.25 11.98 L3.25 7.95 A1.66 1.66 0 0 1 3.75 6.78 L7.71 2.82 A4.17 4.17 0 0 1 13.59 8.70 L9.63 12.48 A1.66 1.66 0 0 1 8.46 12.75 Z" fill="currentColor"/></g><path d="M3.25 12.75 L1.79 14.20"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Feather (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FeatherIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
