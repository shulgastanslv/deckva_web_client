import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.78 3 L12.21 3 C17.17 3 18 3.82 18 8.84 L18 11.15 C18 16.17 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.17 2 11.15 L2 8.84 C2 3.82 2.82 3 7.78 3 Z"/><path d="M6 6.76 L6 13.23 M11.06 7.30 L12.53 8.78 C13.19 9.45 13.19 10.54 12.53 11.21 L11.06 12.69"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6 6.76 L6 13.23 M11.06 7.30 L12.53 8.78 C13.19 9.45 13.19 10.54 12.53 11.21 L11.06 12.69" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.78 3 L12.21 3 C17.17 3 18 3.82 18 8.84 L18 11.15 C18 16.17 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.17 2 11.15 L2 8.84 C2 3.82 2.82 3 7.78 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.16 2.25 L9.66 2.25 C13.6 2.25 14.25 2.93 14.25 7.04 L14.25 8.95 C14.25 13.06 13.6 13.75 9.66 13.75 L6.16 13.75 C2.36 13.75 1.75 13.06 1.75 8.95 L1.75 7.04 C1.75 2.93 2.36 2.25 6.16 2.25 Z"/><path d="M4.75 5.34 L4.75 10.65 M8.76 5.78 L9.92 7.00 C10.44 7.55 10.44 8.44 9.92 8.99 L8.76 10.21"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.75 5.34 L4.75 10.65 M8.76 5.78 L9.92 7.00 C10.44 7.55 10.44 8.44 9.92 8.99 L8.76 10.21" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.16 2.25 L9.66 2.25 C13.6 2.25 14.25 2.93 14.25 7.04 L14.25 8.95 C14.25 13.06 13.6 13.75 9.66 13.75 L6.16 13.75 C2.36 13.75 1.75 13.06 1.75 8.95 L1.75 7.04 C1.75 2.93 2.36 2.25 6.16 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Panel left open (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PanelLeftOpenIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
