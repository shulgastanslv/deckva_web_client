import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><circle cx="6.41" cy="10" r="1.10" fill="currentColor" stroke="none"/><circle cx="10" cy="10" r="1.10" fill="currentColor" stroke="none"/><circle cx="13.58" cy="10" r="1.10" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="6.41" cy="10" r="1.10" fill="#000"/><circle cx="10" cy="10" r="1.10" fill="#000"/><circle cx="13.58" cy="10" r="1.10" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><circle cx="5.13" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="10.86" cy="8" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="5.13" cy="8" r="1" fill="#000"/><circle cx="8" cy="8" r="1" fill="#000"/><circle cx="10.86" cy="8" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle ellipsis (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleEllipsisIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
