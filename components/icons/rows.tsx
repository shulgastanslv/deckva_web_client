import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.2 3 L14.8 3 A3.2 3.2 0 0 1 18 6.23 L18 13.76 A3.2 3.2 0 0 1 14.8 17 L5.2 17 A3.2 3.2 0 0 1 2 13.76 L2 6.23 A3.2 3.2 0 0 1 5.2 3 Z"/><path d="M2 10 L18 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M0.4 10 L19.6 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.2 3 L14.8 3 A3.2 3.2 0 0 1 18 6.23 L18 13.76 A3.2 3.2 0 0 1 14.8 17 L5.2 17 A3.2 3.2 0 0 1 2 13.76 L2 6.23 A3.2 3.2 0 0 1 5.2 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.25 2.25 L11.75 2.25 A2.56 2.56 0 0 1 14.25 5.01 L14.25 11.21 A2.56 2.56 0 0 1 11.75 13.75 L4.25 13.75 A2.56 2.56 0 0 1 1.75 11.21 L1.75 5.01 A2.56 2.56 0 0 1 4.25 2.25 Z"/><path d="M1.75 8.25 L14.25 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.47 8.25 L15.53 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.25 2.25 L11.75 2.25 A2.56 2.56 0 0 1 14.25 5.01 L14.25 11.21 A2.56 2.56 0 0 1 11.75 13.75 L4.25 13.75 A2.56 2.56 0 0 1 1.75 11.21 L1.75 5.01 A2.56 2.56 0 0 1 4.25 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Rows (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RowsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
