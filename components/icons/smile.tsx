import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><circle cx="7.24" cy="8.06" r="1.15" fill="currentColor" stroke="none"/><circle cx="12.75" cy="8.06" r="1.15" fill="currentColor" stroke="none"/><path d="M6.41 11.93 C7.24 13.47 8.51 14.24 10 14.24 C11.49 14.24 12.75 13.47 13.58 11.93"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="7.24" cy="8.06" r="1.15" fill="#000"/><circle cx="12.75" cy="8.06" r="1.15" fill="#000"/><path d="M6.41 11.93 C7.24 13.47 8.51 14.24 10 14.24 C11.49 14.24 12.75 13.47 13.58 11.93" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><circle cx="5.79" cy="6.45" r="1" fill="currentColor" stroke="none"/><circle cx="10.20" cy="6.45" r="1" fill="currentColor" stroke="none"/><path d="M5.13 9.54 C5.79 10.78 6.80 11.39 8 11.39 C9.19 11.39 10.20 10.78 10.86 9.54"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="5.79" cy="6.45" r="1" fill="#000"/><circle cx="10.20" cy="6.45" r="1" fill="#000"/><path d="M5.13 9.54 C5.79 10.78 6.80 11.39 8 11.39 C9.19 11.39 10.20 10.78 10.86 9.54" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Smile (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SmileIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
