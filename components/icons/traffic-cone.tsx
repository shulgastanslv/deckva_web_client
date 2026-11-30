import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.94 2 L11.05 2 A1.06 1.06 0 0 1 12.08 2.77 L15.5 15.59 A1.06 1.06 0 0 1 14.47 17 L5.53 17 A1.06 1.06 0 0 1 4.5 15.59 L7.91 2.77 A1.06 1.06 0 0 1 8.94 2 Z"/><path d="M6.74 7 L13.25 7 M5.46 12 L14.53 12"/><path d="M2 17 L18 17"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M4.66 7 L15.33 7 M3.6 12 L16.4 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.94 2 L11.05 2 A1.06 1.06 0 0 1 12.08 2.77 L15.5 15.59 A1.06 1.06 0 0 1 14.47 17 L5.53 17 A1.06 1.06 0 0 1 4.5 15.59 L7.91 2.77 A1.06 1.06 0 0 1 8.94 2 Z" fill="currentColor"/></g><path d="M2 17 L18 17"/>';
const o16 = '<path d="M7.15 1.75 L8.84 1.75 A0.85 0.85 0 0 1 9.66 2.37 L12.4 12.62 A0.85 0.85 0 0 1 11.57 13.75 L4.42 13.75 A0.85 0.85 0 0 1 3.6 12.62 L6.33 2.37 A0.85 0.85 0 0 1 7.15 1.75 Z"/><path d="M5.39 5.75 L10.60 5.75 M4.37 9.75 L11.62 9.75"/><path d="M1.6 13.75 L14.4 13.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M3.73 5.75 L12.26 5.75 M2.88 9.75 L13.12 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.15 1.75 L8.84 1.75 A0.85 0.85 0 0 1 9.66 2.37 L12.4 12.62 A0.85 0.85 0 0 1 11.57 13.75 L4.42 13.75 A0.85 0.85 0 0 1 3.6 12.62 L6.33 2.37 A0.85 0.85 0 0 1 7.15 1.75 Z" fill="currentColor"/></g><path d="M1.6 13.75 L14.4 13.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Traffic cone (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TrafficConeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
