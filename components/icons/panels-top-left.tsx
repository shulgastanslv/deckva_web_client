import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.42 3 L14.92 3 A3.2 3.2 0 0 1 18 6.15 L18 14.08 A3.2 3.2 0 0 1 14.92 17 L5.42 17 A3.2 3.2 0 0 1 2 14.08 L2 6.15 A3.2 3.2 0 0 1 5.42 3 Z"/><path d="M2 8 L18 8 M8 8 L8 17"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M0.4 8 L19.6 8 M8 8 L8 18.6" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.42 3 L14.92 3 A3.2 3.2 0 0 1 18 6.15 L18 14.08 A3.2 3.2 0 0 1 14.92 17 L5.42 17 A3.2 3.2 0 0 1 2 14.08 L2 6.15 A3.2 3.2 0 0 1 5.42 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.32 2.25 L11.78 2.25 A2.56 2.56 0 0 1 14.25 4.77 L14.25 11.31 A2.56 2.56 0 0 1 11.78 13.75 L4.32 13.75 A2.56 2.56 0 0 1 1.75 11.31 L1.75 4.77 A2.56 2.56 0 0 1 4.32 2.25 Z"/><path d="M1.75 6.25 L14.25 6.25 M6.25 6.25 L6.25 13.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.47 6.25 L15.53 6.25 M6.25 6.25 L6.25 15.03" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.32 2.25 L11.78 2.25 A2.56 2.56 0 0 1 14.25 4.77 L14.25 11.31 A2.56 2.56 0 0 1 11.78 13.75 L4.32 13.75 A2.56 2.56 0 0 1 1.75 11.31 L1.75 4.77 A2.56 2.56 0 0 1 4.32 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Panels top left (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PanelsTopLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
