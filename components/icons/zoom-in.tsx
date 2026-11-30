import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="9" cy="9" r="7.01"/><path d="M14.33 14.33 L17.98 17.98"/><path d="M9 6.19 L9 11.80 M6.19 9 L11.80 9"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9 6.19 L9 11.80 M6.19 9 L11.80 9" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.98 9 A7.01 7.01 0 1 0 16.01 9 A7.01 7.01 0 1 0 1.98 9 Z" fill="currentColor"/></g><path d="M14.33 14.33 L17.98 17.98"/>';
const o16 = '<circle cx="6.75" cy="6.75" r="5.61"/><path d="M11.01 11.01 L13.93 13.93"/><path d="M6.75 4.50 L6.75 8.99 M4.50 6.75 L8.99 6.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.75 4.50 L6.75 8.99 M4.50 6.75 L8.99 6.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.13 6.75 A5.61 5.61 0 1 0 12.36 6.75 A5.61 5.61 0 1 0 1.13 6.75 Z" fill="currentColor"/></g><path d="M11.01 11.01 L13.93 13.93"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Zoom in (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ZoomInIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
