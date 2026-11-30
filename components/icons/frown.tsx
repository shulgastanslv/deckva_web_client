import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M6.69 14.13 C7.40 12.59 8.62 11.93 10 11.93 C11.37 11.93 12.59 12.59 13.31 14.13"/><circle cx="7.24" cy="8.06" r="1.15" fill="currentColor" stroke="none"/><circle cx="12.75" cy="8.06" r="1.15" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.69 14.13 C7.40 12.59 8.62 11.93 10 11.93 C11.37 11.93 12.59 12.59 13.31 14.13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="7.24" cy="8.06" r="1.15" fill="#000"/><circle cx="12.75" cy="8.06" r="1.15" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M5.35 11.31 C5.92 10.07 6.89 9.54 8 9.54 C9.10 9.54 10.07 10.07 10.64 11.31"/><circle cx="5.79" cy="6.45" r="1" fill="currentColor" stroke="none"/><circle cx="10.20" cy="6.45" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.35 11.31 C5.92 10.07 6.89 9.54 8 9.54 C9.10 9.54 10.07 10.07 10.64 11.31" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="5.79" cy="6.45" r="1" fill="#000"/><circle cx="10.20" cy="6.45" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Frown (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FrownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
