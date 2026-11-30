import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2 L10 2 A5.25 5.25 0 0 1 15 7.25 L15 12.75 A5.25 5.25 0 0 1 10 18 L10 18 A5.25 5.25 0 0 1 5 12.75 L5 7.25 A5.25 5.25 0 0 1 10 2 Z"/><path d="M10 5.5 L10 8"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 5.5 L10 8" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 2 L10 2 A5.25 5.25 0 0 1 15 7.25 L15 12.75 A5.25 5.25 0 0 1 10 18 L10 18 A5.25 5.25 0 0 1 5 12.75 L5 7.25 A5.25 5.25 0 0 1 10 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8.25 1.6 L8.25 1.6 A4.2 4.2 0 0 1 12.25 5.8 L12.25 10.2 A4.2 4.2 0 0 1 8.25 14.4 L8.25 14.4 A4.2 4.2 0 0 1 3.75 10.2 L3.75 5.8 A4.2 4.2 0 0 1 8.25 1.6 Z"/><path d="M8.25 4.4 L8.25 6.4"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 4.4 L8.25 6.4" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.25 1.6 L8.25 1.6 A4.2 4.2 0 0 1 12.25 5.8 L12.25 10.2 A4.2 4.2 0 0 1 8.25 14.4 L8.25 14.4 A4.2 4.2 0 0 1 3.75 10.2 L3.75 5.8 A4.2 4.2 0 0 1 8.25 1.6 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mouse (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MouseIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
