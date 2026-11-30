import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M7.51 7.51 C7.51 6.13 8.62 5.31 10 5.31 C11.37 5.31 12.48 6.13 12.48 7.51 C12.48 9.17 10 9.44 10 11.10"/><circle cx="10" cy="14.13" r="1.15" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.51 7.51 C7.51 6.13 8.62 5.31 10 5.31 C11.37 5.31 12.48 6.13 12.48 7.51 C12.48 9.17 10 9.44 10 11.10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10" cy="14.13" r="1.15" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M6.01 6.01 C6.01 4.91 6.89 4.24 8 4.24 C9.10 4.24 9.98 4.91 9.98 6.01 C9.98 7.33 8 7.55 8 8.88"/><circle cx="8" cy="11.31" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.01 6.01 C6.01 4.91 6.89 4.24 8 4.24 C9.10 4.24 9.98 4.91 9.98 6.01 C9.98 7.33 8 7.55 8 8.88" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8" cy="11.31" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Help (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HelpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
