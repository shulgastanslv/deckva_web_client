import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M6.69 10.27 L7.90 11.49 C8.45 12.03 9.34 12.03 9.89 11.49 L13.31 8.06"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.69 10.27 L7.90 11.49 C8.45 12.03 9.34 12.03 9.89 11.49 L13.31 8.06" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M5.35 8.22 L6.32 9.19 C6.76 9.63 7.47 9.63 7.91 9.19 L10.64 6.45"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.35 8.22 L6.32 9.19 C6.76 9.63 7.47 9.63 7.91 9.19 L10.64 6.45" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle check (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
