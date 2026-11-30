import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2 A8 8 0 1 0 18 10 A3.2 3.2 0 0 1 14 6 A3.2 3.2 0 0 1 10 2 Z"/><circle cx="6.41" cy="8.06" r="1.10" fill="currentColor" stroke="none"/><circle cx="10" cy="11.65" r="1.10" fill="currentColor" stroke="none"/><circle cx="14.13" cy="13.86" r="1.10" fill="currentColor" stroke="none"/><circle cx="6.96" cy="14.13" r="1.10" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="6.41" cy="8.06" r="1.10" fill="#000"/><circle cx="10" cy="11.65" r="1.10" fill="#000"/><circle cx="14.13" cy="13.86" r="1.10" fill="#000"/><circle cx="6.96" cy="14.13" r="1.10" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M10 2 A8 8 0 1 0 18 10 A3.2 3.2 0 0 1 14 6 A3.2 3.2 0 0 1 10 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8 1.6 A6.4 6.4 0 1 0 14.4 8 A2.56 2.56 0 0 1 11.2 4.8 A2.56 2.56 0 0 1 8 1.6 Z"/><circle cx="5.13" cy="6.45" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="9.32" r="1" fill="currentColor" stroke="none"/><circle cx="11.31" cy="11.09" r="1" fill="currentColor" stroke="none"/><circle cx="5.57" cy="11.31" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="5.13" cy="6.45" r="1" fill="#000"/><circle cx="8" cy="9.32" r="1" fill="#000"/><circle cx="11.31" cy="11.09" r="1" fill="#000"/><circle cx="5.57" cy="11.31" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M8 1.6 A6.4 6.4 0 1 0 14.4 8 A2.56 2.56 0 0 1 11.2 4.8 A2.56 2.56 0 0 1 8 1.6 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Cookie (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CookieIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
