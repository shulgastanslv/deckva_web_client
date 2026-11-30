import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="13" cy="4" r="3.25" fill="#000"/><circle cx="7" cy="10" r="3.25" fill="#000"/><circle cx="12" cy="16" r="3.25" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M3 4 L17 4 M3 10 L17 10 M3 16 L17 16"/></g><circle cx="13" cy="4" r="2" fill="currentColor" stroke="none"/><circle cx="7" cy="10" r="2" fill="currentColor" stroke="none"/><circle cx="12" cy="16" r="2" fill="currentColor" stroke="none"/>';
const o16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="10.4" cy="3.25" r="2.85" fill="#000"/><circle cx="5.6" cy="8.25" r="2.85" fill="#000"/><circle cx="9.6" cy="12.75" r="2.85" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.4 3.25 L13.6 3.25 M2.4 8.25 L13.6 8.25 M2.4 12.75 L13.6 12.75"/></g><circle cx="10.4" cy="3.25" r="1.6" fill="currentColor" stroke="none"/><circle cx="5.6" cy="8.25" r="1.6" fill="currentColor" stroke="none"/><circle cx="9.6" cy="12.75" r="1.6" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Sliders (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SlidersIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
