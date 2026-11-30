import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.2 3 L14.8 3 A3.13 3.13 0 0 1 18 6.24 L18 13.8 A3.13 3.13 0 0 1 14.8 17 L5.2 17 A3.13 3.13 0 0 1 2 13.8 L2 6.24 A3.13 3.13 0 0 1 5.2 3 Z"/><path d="M6.26 13 L13.73 13"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.26 13 L13.73 13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.2 3 L14.8 3 A3.13 3.13 0 0 1 18 6.24 L18 13.8 A3.13 3.13 0 0 1 14.8 17 L5.2 17 A3.13 3.13 0 0 1 2 13.8 L2 6.24 A3.13 3.13 0 0 1 5.2 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.25 2.75 L11.75 2.75 A2.50 2.50 0 0 1 14.25 5.18 L14.25 10.85 A2.50 2.50 0 0 1 11.75 13.25 L4.25 13.25 A2.50 2.50 0 0 1 1.75 10.85 L1.75 5.18 A2.50 2.50 0 0 1 4.25 2.75 Z"/><path d="M5.08 10.25 L10.91 10.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.08 10.25 L10.91 10.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.25 2.75 L11.75 2.75 A2.50 2.50 0 0 1 14.25 5.18 L14.25 10.85 A2.50 2.50 0 0 1 11.75 13.25 L4.25 13.25 A2.50 2.50 0 0 1 1.75 10.85 L1.75 5.18 A2.50 2.50 0 0 1 4.25 2.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Panel bottom (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PanelBottomIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
