import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M7.24 12.75 L12.75 7.24"/><circle cx="7.51" cy="7.51" r="1.10" fill="currentColor" stroke="none"/><circle cx="12.48" cy="12.48" r="1.10" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.24 12.75 L12.75 7.24" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="7.51" cy="7.51" r="1.10" fill="#000"/><circle cx="12.48" cy="12.48" r="1.10" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M5.79 10.20 L10.20 5.79"/><circle cx="6.01" cy="6.01" r="1" fill="currentColor" stroke="none"/><circle cx="9.98" cy="9.98" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.79 10.20 L10.20 5.79" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="6.01" cy="6.01" r="1" fill="#000"/><circle cx="9.98" cy="9.98" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle percent (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CirclePercentIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
