import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.2 3 L14.8 3 A3.2 3.2 0 0 1 18 6.24 L18 13.8 A3.2 3.2 0 0 1 14.8 17 L5.2 17 A3.2 3.2 0 0 1 2 13.8 L2 6.24 A3.2 3.2 0 0 1 5.2 3 Z"/><path d="M2 13 L18 13 M7.33 9.21 L8.8 7.73 C9.46 7.05 10.53 7.05 11.2 7.73 L12.66 9.21"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2 13 L18 13 M7.33 9.21 L8.8 7.73 C9.46 7.05 10.53 7.05 11.2 7.73 L12.66 9.21" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.2 3 L14.8 3 A3.2 3.2 0 0 1 18 6.24 L18 13.8 A3.2 3.2 0 0 1 14.8 17 L5.2 17 A3.2 3.2 0 0 1 2 13.8 L2 6.24 A3.2 3.2 0 0 1 5.2 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.25 2.25 L11.75 2.25 A2.56 2.56 0 0 1 14.25 4.84 L14.25 10.95 A2.56 2.56 0 0 1 11.75 13.75 L4.25 13.75 A2.56 2.56 0 0 1 1.75 10.95 L1.75 4.84 A2.56 2.56 0 0 1 4.25 2.25 Z"/><path d="M1.75 10.25 L14.25 10.25 M5.91 7.22 L7.06 6.03 C7.58 5.49 8.42 5.49 8.93 6.03 L10.08 7.22"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.75 10.25 L14.25 10.25 M5.91 7.22 L7.06 6.03 C7.58 5.49 8.42 5.49 8.93 6.03 L10.08 7.22" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.25 2.25 L11.75 2.25 A2.56 2.56 0 0 1 14.25 4.84 L14.25 10.95 A2.56 2.56 0 0 1 11.75 13.75 L4.25 13.75 A2.56 2.56 0 0 1 1.75 10.95 L1.75 4.84 A2.56 2.56 0 0 1 4.25 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Panel bottom open (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PanelBottomOpenIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
