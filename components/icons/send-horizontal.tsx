import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M15.19 8.20 L6.13 3.76 A1.58 1.58 0 0 0 4.01 5.86 L5.77 9.50 A1.14 1.14 0 0 1 5.77 10.49 L4.01 14.13 A1.58 1.58 0 0 0 6.13 16.24 L15.19 11.79 A1.99 1.99 0 0 0 15.19 8.20 Z"/><path d="M6.01 10 L11.42 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.01 10 L11.42 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M15.19 8.20 L6.13 3.76 A1.58 1.58 0 0 0 4.01 5.86 L5.77 9.50 A1.14 1.14 0 0 1 5.77 10.49 L4.01 14.13 A1.58 1.58 0 0 0 6.13 16.24 L15.19 11.79 A1.99 1.99 0 0 0 15.19 8.20 Z" fill="currentColor"/></g>';
const o16 = '<path d="M12.15 6.81 L4.91 3.25 A1.26 1.26 0 0 0 3.21 4.94 L4.61 7.85 A0.91 0.91 0 0 1 4.61 8.64 L3.21 11.55 A1.26 1.26 0 0 0 4.91 13.24 L12.15 9.68 A1.59 1.59 0 0 0 12.15 6.81 Z"/><path d="M4.80 8.25 L9.14 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.80 8.25 L9.14 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M12.15 6.81 L4.91 3.25 A1.26 1.26 0 0 0 3.21 4.94 L4.61 7.85 A0.91 0.91 0 0 1 4.61 8.64 L3.21 11.55 A1.26 1.26 0 0 0 4.91 13.24 L12.15 9.68 A1.59 1.59 0 0 0 12.15 6.81 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Send horizontal (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SendHorizontalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
