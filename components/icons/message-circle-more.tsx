import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z"/><circle cx="6.44" cy="10" r="1.14" fill="currentColor" stroke="none"/><circle cx="10" cy="10" r="1.14" fill="currentColor" stroke="none"/><circle cx="13.55" cy="10" r="1.14" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="6.44" cy="10" r="1.14" fill="#000"/><circle cx="10" cy="10" r="1.14" fill="#000"/><circle cx="13.55" cy="10" r="1.14" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z"/><circle cx="5.15" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="10.84" cy="8" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="5.15" cy="8" r="1" fill="#000"/><circle cx="8" cy="8" r="1" fill="#000"/><circle cx="10.84" cy="8" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message circle more (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageCircleMoreIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
