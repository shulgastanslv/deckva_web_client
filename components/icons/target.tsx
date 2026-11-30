import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><circle cx="10" cy="10" r="4.13"/><circle cx="10" cy="10" r="1.37" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.86 10 A4.13 4.13 0 1 0 14.13 10 A4.13 4.13 0 1 0 5.86 10 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g><circle cx="10" cy="10" r="1.37" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><circle cx="8" cy="8" r="3.31"/><circle cx="8" cy="8" r="1.10" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.69 8 A3.31 3.31 0 1 0 11.31 8 A3.31 3.31 0 1 0 4.69 8 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g><circle cx="8" cy="8" r="1.10" fill="currentColor" stroke="none"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Target (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TargetIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
