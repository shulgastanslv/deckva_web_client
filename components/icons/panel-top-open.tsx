import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.2 3 L14.8 3 A3.2 3.2 0 0 1 18 6.2 L18 13.75 A3.2 3.2 0 0 1 14.8 17 L5.2 17 A3.2 3.2 0 0 1 2 13.75 L2 6.2 A3.2 3.2 0 0 1 5.2 3 Z"/><path d="M2 7 L18 7 M7.33 10.78 L8.8 12.27 C9.46 12.94 10.53 12.94 11.2 12.27 L12.66 10.78"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2 7 L18 7 M7.33 10.78 L8.8 12.27 C9.46 12.94 10.53 12.94 11.2 12.27 L12.66 10.78" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.2 3 L14.8 3 A3.2 3.2 0 0 1 18 6.2 L18 13.75 A3.2 3.2 0 0 1 14.8 17 L5.2 17 A3.2 3.2 0 0 1 2 13.75 L2 6.2 A3.2 3.2 0 0 1 5.2 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.25 2.25 L11.75 2.25 A2.56 2.56 0 0 1 14.25 5.05 L14.25 11.15 A2.56 2.56 0 0 1 11.75 13.75 L4.25 13.75 A2.56 2.56 0 0 1 1.75 11.15 L1.75 5.05 A2.56 2.56 0 0 1 4.25 2.25 Z"/><path d="M1.75 5.75 L14.25 5.75 M5.91 8.77 L7.06 9.96 C7.58 10.50 8.42 10.50 8.93 9.96 L10.08 8.77"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.75 5.75 L14.25 5.75 M5.91 8.77 L7.06 9.96 C7.58 10.50 8.42 10.50 8.93 9.96 L10.08 8.77" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.25 2.25 L11.75 2.25 A2.56 2.56 0 0 1 14.25 5.05 L14.25 11.15 A2.56 2.56 0 0 1 11.75 13.75 L4.25 13.75 A2.56 2.56 0 0 1 1.75 11.15 L1.75 5.05 A2.56 2.56 0 0 1 4.25 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Panel top open (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PanelTopOpenIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
