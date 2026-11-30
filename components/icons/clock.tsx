import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M10 6.13 L10 8.75 C10 9.52 10.40 10.24 11.07 10.64 L12.75 11.65"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 6.13 L10 8.75 C10 9.52 10.40 10.24 11.07 10.64 L12.75 11.65" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.85 8 A6.4 6.4 0 1 0 14.65 8 A6.4 6.4 0 1 0 1.85 8 Z"/><path d="M8.25 4.91 L8.25 7.00 C8.25 7.62 8.57 8.19 9.10 8.51 L10.45 9.32"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 4.91 L8.25 7.00 C8.25 7.62 8.57 8.19 9.10 8.51 L10.45 9.32" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.85 8 A6.4 6.4 0 1 0 14.65 8 A6.4 6.4 0 1 0 1.85 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Clock (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ClockIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
