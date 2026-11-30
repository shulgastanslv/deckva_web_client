import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.72 9.72 A8 8 0 1 0 17.72 9.72 A8 8 0 1 0 1.72 9.72 Z"/><path d="M4.09 4.09 L15.35 15.35"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2 2 L17.44 17.44" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.72 9.72 A8 8 0 1 0 17.72 9.72 A8 8 0 1 0 1.72 9.72 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.37 7.77 A6.4 6.4 0 1 0 14.17 7.77 A6.4 6.4 0 1 0 1.37 7.77 Z"/><path d="M3.27 3.27 L12.28 12.28"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.6 1.6 L13.95 13.95" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.37 7.77 A6.4 6.4 0 1 0 14.17 7.77 A6.4 6.4 0 1 0 1.37 7.77 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Ban (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BanIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
