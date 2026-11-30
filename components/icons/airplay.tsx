import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.5 14 L4.5 14 A2.5 2.5 0 0 1 2 11.5 L2 5.5 A2.5 2.5 0 0 1 4.5 3 L15.5 3 A2.5 2.5 0 0 1 18 5.5 L18 11.5 A2.5 2.5 0 0 1 15.5 14 L14.5 14"/><path d="M10.93 12.27 L12.96 15.45 A1.1 1.1 0 0 1 12.03 17 L7.96 17 A1.1 1.1 0 0 1 7.03 15.45 L9.06 12.27 A1.1 1.1 0 0 1 10.93 12.27 Z"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10.93 12.27 L12.96 15.45 A1.1 1.1 0 0 1 12.03 17 L7.96 17 A1.1 1.1 0 0 1 7.03 15.45 L9.06 12.27 A1.1 1.1 0 0 1 10.93 12.27 Z" fill="#000" stroke="#000" stroke-width="4.75" stroke-linejoin="round"/></mask><g mask="url(#__ID__0)"><path d="M4.5 3 L15.5 3 A2.5 2.5 0 0 1 18 5.5 L18 11.5 A2.5 2.5 0 0 1 15.5 14 L4.5 14 A2.5 2.5 0 0 1 2 11.5 L2 5.5 A2.5 2.5 0 0 1 4.5 3 Z" fill="currentColor"/></g><path d="M10.93 12.27 L12.96 15.45 A1.1 1.1 0 0 1 12.03 17 L7.96 17 A1.1 1.1 0 0 1 7.03 15.45 L9.06 12.27 A1.1 1.1 0 0 1 10.93 12.27 Z" fill="currentColor"/>';
const o16 = '<path d="M4.48 11.25 L3.70 11.25 A2 2 0 0 1 1.75 9.20 L1.75 4.29 A2 2 0 0 1 3.70 2.25 L12.29 2.25 A2 2 0 0 1 14.25 4.29 L14.25 9.20 A2 2 0 0 1 12.29 11.25 L11.51 11.25"/><path d="M8.73 9.83 L10.31 12.46 A0.88 0.88 0 0 1 9.58 13.75 L6.41 13.75 A0.88 0.88 0 0 1 5.68 12.46 L7.26 9.83 A0.88 0.88 0 0 1 8.73 9.83 Z"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.73 9.83 L10.31 12.46 A0.88 0.88 0 0 1 9.58 13.75 L6.41 13.75 A0.88 0.88 0 0 1 5.68 12.46 L7.26 9.83 A0.88 0.88 0 0 1 8.73 9.83 Z" fill="#000" stroke="#000" stroke-width="4.5" stroke-linejoin="round"/></mask><g mask="url(#__ID__0)"><path d="M3.70 2.25 L12.29 2.25 A2 2 0 0 1 14.25 4.29 L14.25 9.20 A2 2 0 0 1 12.29 11.25 L3.70 11.25 A2 2 0 0 1 1.75 9.20 L1.75 4.29 A2 2 0 0 1 3.70 2.25 Z" fill="currentColor"/></g><path d="M8.73 9.83 L10.31 12.46 A0.88 0.88 0 0 1 9.58 13.75 L6.41 13.75 A0.88 0.88 0 0 1 5.68 12.46 L7.26 9.83 A0.88 0.88 0 0 1 8.73 9.83 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Airplay (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AirplayIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
