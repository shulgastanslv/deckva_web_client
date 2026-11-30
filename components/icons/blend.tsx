import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.73 7.5 A5.77 5.77 0 1 0 13.27 7.5 A5.77 5.77 0 1 0 1.73 7.5 Z"/><path d="M6.73 12.5 A5.77 5.77 0 1 0 18.27 12.5 A5.77 5.77 0 1 0 6.73 12.5 Z"/>';
const s20 = '<path d="M1.73 7.5 A5.77 5.77 0 1 0 13.27 7.5 A5.77 5.77 0 1 0 1.73 7.5 Z"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M1.73 7.5 A5.77 5.77 0 1 0 13.27 7.5 A5.77 5.77 0 1 0 1.73 7.5 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.73 12.5 A5.77 5.77 0 1 0 18.27 12.5 A5.77 5.77 0 1 0 6.73 12.5 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.38 6 A4.61 4.61 0 1 0 10.61 6 A4.61 4.61 0 1 0 1.38 6 Z"/><path d="M5.38 10 A4.61 4.61 0 1 0 14.61 10 A4.61 4.61 0 1 0 5.38 10 Z"/>';
const s16 = '<path d="M1.38 6 A4.61 4.61 0 1 0 10.61 6 A4.61 4.61 0 1 0 1.38 6 Z"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.38 6 A4.61 4.61 0 1 0 10.61 6 A4.61 4.61 0 1 0 1.38 6 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.38 10 A4.61 4.61 0 1 0 14.61 10 A4.61 4.61 0 1 0 5.38 10 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Blend (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BlendIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
