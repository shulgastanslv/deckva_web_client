import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="4" cy="13" r="3.25" fill="#000"/><circle cx="10" cy="7" r="3.25" fill="#000"/><circle cx="16" cy="12" r="3.25" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M4 3 L4 17 M10 3 L10 17 M16 3 L16 17"/></g><circle cx="4" cy="13" r="2" fill="currentColor" stroke="none"/><circle cx="10" cy="7" r="2" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="2" fill="currentColor" stroke="none"/>';
const o16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="3.25" cy="10.4" r="2.85" fill="#000"/><circle cx="8.25" cy="5.6" r="2.85" fill="#000"/><circle cx="12.75" cy="9.6" r="2.85" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M3.25 2.4 L3.25 13.6 M8.25 2.4 L8.25 13.6 M12.75 2.4 L12.75 13.6"/></g><circle cx="3.25" cy="10.4" r="1.6" fill="currentColor" stroke="none"/><circle cx="8.25" cy="5.6" r="1.6" fill="currentColor" stroke="none"/><circle cx="12.75" cy="9.6" r="1.6" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Sliders vertical (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SlidersVerticalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
