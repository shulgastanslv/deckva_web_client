import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="13.42" cy="6.57" r="3.99"/><path d="M10.08 4.43 L15.56 9.91"/><path d="M9.47 7.05 L3.17 14.80 A1.31 1.31 0 0 0 3.25 16.56 L3.44 16.74 A1.31 1.31 0 0 0 5.19 16.83 L12.94 10.52"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9.19 3.55 L16.44 10.80" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><circle cx="13.42" cy="6.57" r="3.99" fill="currentColor"/></g><path d="M9.47 7.05 L3.17 14.80 A1.31 1.31 0 0 0 3.25 16.56 L3.44 16.74 A1.31 1.31 0 0 0 5.19 16.83 L12.94 10.52 L9.47 7.05 Z" fill="currentColor"/>';
const o16 = '<circle cx="10.74" cy="5.25" r="3.19"/><path d="M8.06 3.55 L12.45 7.93"/><path d="M7.58 5.64 L2.53 11.84 A1.04 1.04 0 0 0 2.60 13.24 L2.75 13.39 A1.04 1.04 0 0 0 4.15 13.46 L10.35 8.42"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.35 2.84 L13.15 8.64" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><circle cx="10.74" cy="5.25" r="3.19" fill="currentColor"/></g><path d="M7.58 5.64 L2.53 11.84 A1.04 1.04 0 0 0 2.60 13.24 L2.75 13.39 A1.04 1.04 0 0 0 4.15 13.46 L10.35 8.42 L7.58 5.64 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mic vocal (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MicVocalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
