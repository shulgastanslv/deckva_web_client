import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.25 5 L12.75 5 A5.5 5.5 0 0 1 18.25 10.5 L18.25 10.5 A5.5 5.5 0 0 1 12.75 16 L7.25 16 A5.5 5.5 0 0 1 1.75 10.5 L1.75 10.5 A5.5 5.5 0 0 1 7.25 5 Z"/><circle cx="12.75" cy="10.5" r="2.5"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10.25 10.5 A2.5 2.5 0 1 0 15.25 10.5 A2.5 2.5 0 1 0 10.25 10.5 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.25 5 L12.75 5 A5.5 5.5 0 0 1 18.25 10.5 L18.25 10.5 A5.5 5.5 0 0 1 12.75 16 L7.25 16 A5.5 5.5 0 0 1 1.75 10.5 L1.75 10.5 A5.5 5.5 0 0 1 7.25 5 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.8 3.75 L10.2 3.75 A4.4 4.4 0 0 1 14.6 8 L14.6 8 A4.4 4.4 0 0 1 10.2 12.25 L5.8 12.25 A4.4 4.4 0 0 1 1.4 8 L1.4 8 A4.4 4.4 0 0 1 5.8 3.75 Z"/><circle cx="10.2" cy="8" r="2"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.2 8 A2 2 0 1 0 12.2 8 A2 2 0 1 0 8.2 8 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.8 3.75 L10.2 3.75 A4.4 4.4 0 0 1 14.6 8 L14.6 8 A4.4 4.4 0 0 1 10.2 12.25 L5.8 12.25 A4.4 4.4 0 0 1 1.4 8 L1.4 8 A4.4 4.4 0 0 1 5.8 3.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Toggle right (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ToggleRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
