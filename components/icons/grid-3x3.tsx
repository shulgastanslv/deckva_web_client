import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 2 L15 2 A3.2 3.2 0 0 1 18 5 L18 15 A3.2 3.2 0 0 1 15 18 L5 18 A3.2 3.2 0 0 1 2 15 L2 5 A3.2 3.2 0 0 1 5 2 Z"/><path d="M7 2 L7 18 M13 2 L13 18 M2 7 L18 7 M2 13 L18 13"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7 0.4 L7 19.6 M13 0.4 L13 19.6 M0.4 7 L19.6 7 M0.4 13 L19.6 13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5 2 L15 2 A3.2 3.2 0 0 1 18 5 L18 15 A3.2 3.2 0 0 1 15 18 L5 18 A3.2 3.2 0 0 1 2 15 L2 5 A3.2 3.2 0 0 1 5 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.15 1.75 L11.85 1.75 A2.56 2.56 0 0 1 14.25 4.15 L14.25 11.85 A2.56 2.56 0 0 1 11.85 14.25 L4.15 14.25 A2.56 2.56 0 0 1 1.75 11.85 L1.75 4.15 A2.56 2.56 0 0 1 4.15 1.75 Z"/><path d="M5.75 1.75 L5.75 14.25 M10.25 1.75 L10.25 14.25 M1.75 5.75 L14.25 5.75 M1.75 10.25 L14.25 10.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.75 0.47 L5.75 15.53 M10.25 0.47 L10.25 15.53 M0.47 5.75 L15.53 5.75 M0.47 10.25 L15.53 10.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.15 1.75 L11.85 1.75 A2.56 2.56 0 0 1 14.25 4.15 L14.25 11.85 A2.56 2.56 0 0 1 11.85 14.25 L4.15 14.25 A2.56 2.56 0 0 1 1.75 11.85 L1.75 4.15 A2.56 2.56 0 0 1 4.15 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Grid 3x3 (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function Grid3x3Icon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
