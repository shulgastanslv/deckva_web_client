import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.89 3 L15 3 A2.93 2.93 0 0 1 18 5.89 L18 15.10 A2.93 2.93 0 0 1 15 18 L4.89 18 A2.93 2.93 0 0 1 2 15.10 L2 5.89 A2.93 2.93 0 0 1 4.89 3 Z"/><path d="M12 3 L12 18 M12 8 L18 8 M12 13 L18 13"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M12 1.4 L12 19.6 M12 8 L19.6 8 M12 13 L19.6 13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.89 3 L15 3 A2.93 2.93 0 0 1 18 5.89 L18 15.10 A2.93 2.93 0 0 1 15 18 L4.89 18 A2.93 2.93 0 0 1 2 15.10 L2 5.89 A2.93 2.93 0 0 1 4.89 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.06 2.25 L12 2.25 A2.34 2.34 0 0 1 14.25 4.56 L14.25 11.93 A2.34 2.34 0 0 1 12 14.25 L4.06 14.25 A2.34 2.34 0 0 1 1.75 11.93 L1.75 4.56 A2.34 2.34 0 0 1 4.06 2.25 Z"/><path d="M9.75 2.25 L9.75 14.25 M9.75 6.25 L14.25 6.25 M9.75 10.25 L14.25 10.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M9.75 0.97 L9.75 15.53 M9.75 6.25 L15.53 6.25 M9.75 10.25 L15.53 10.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.06 2.25 L12 2.25 A2.34 2.34 0 0 1 14.25 4.56 L14.25 11.93 A2.34 2.34 0 0 1 12 14.25 L4.06 14.25 A2.34 2.34 0 0 1 1.75 11.93 L1.75 4.56 A2.34 2.34 0 0 1 4.06 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Table properties (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TablePropertiesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
