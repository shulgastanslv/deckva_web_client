import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 3 L15 3 A3.2 3.2 0 0 1 18 6 L18 14 A3.2 3.2 0 0 1 15 17 L5 17 A3.2 3.2 0 0 1 2 14 L2 6 A3.2 3.2 0 0 1 5 3 Z"/><path d="M7 3 L7 17 M13 3 L13 17"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7 1.4 L7 18.6 M13 1.4 L13 18.6" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5 3 L15 3 A3.2 3.2 0 0 1 18 6 L18 14 A3.2 3.2 0 0 1 15 17 L5 17 A3.2 3.2 0 0 1 2 14 L2 6 A3.2 3.2 0 0 1 5 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.15 2.25 L11.85 2.25 A2.56 2.56 0 0 1 14.25 4.71 L14.25 11.28 A2.56 2.56 0 0 1 11.85 13.75 L4.15 13.75 A2.56 2.56 0 0 1 1.75 11.28 L1.75 4.71 A2.56 2.56 0 0 1 4.15 2.25 Z"/><path d="M5.75 2.25 L5.75 13.75 M10.25 2.25 L10.25 13.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.75 0.97 L5.75 15.03 M10.25 0.97 L10.25 15.03" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.15 2.25 L11.85 2.25 A2.56 2.56 0 0 1 14.25 4.71 L14.25 11.28 A2.56 2.56 0 0 1 11.85 13.75 L4.15 13.75 A2.56 2.56 0 0 1 1.75 11.28 L1.75 4.71 A2.56 2.56 0 0 1 4.15 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Columns 3 (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function Columns3Icon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
