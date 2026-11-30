import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M10 9.17 L10 14.13"/><circle cx="10" cy="6.13" r="1.21" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 9.17 L10 14.13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10" cy="6.13" r="1.21" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.85 8 A6.4 6.4 0 1 0 14.65 8 A6.4 6.4 0 1 0 1.85 8 Z"/><path d="M8.25 7.33 L8.25 11.31"/><circle cx="8.25" cy="4.91" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 7.33 L8.25 11.31" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8.25" cy="4.91" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M1.85 8 A6.4 6.4 0 1 0 14.65 8 A6.4 6.4 0 1 0 1.85 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Info (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function InfoIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
