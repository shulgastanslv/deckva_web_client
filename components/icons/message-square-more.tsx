import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.91 18 8.41 L18 9.38 C18 14.20 17.23 15 12.57 15 L7.73 15 A1.71 1.71 0 0 0 6.67 15.36 L4.57 16.99 A1.58 1.58 0 0 1 2 15.74 L2 8.41 C2 2.91 2.88 2 8.2 2 Z"/><circle cx="6.28" cy="8.5" r="1.19" fill="currentColor" stroke="none"/><circle cx="10" cy="8.5" r="1.19" fill="currentColor" stroke="none"/><circle cx="13.71" cy="8.5" r="1.19" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="6.28" cy="8.5" r="1.19" fill="#000"/><circle cx="10" cy="8.5" r="1.19" fill="#000"/><circle cx="13.71" cy="8.5" r="1.19" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.91 18 8.41 L18 9.38 C18 14.20 17.23 15 12.57 15 L7.73 15 A1.71 1.71 0 0 0 6.67 15.36 L4.57 16.99 A1.58 1.58 0 0 1 2 15.74 L2 8.41 C2 2.91 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.45 14.25 6.68 L14.25 7.43 C14.25 11.13 13.64 11.75 10.00 11.75 L6.22 11.75 A1.36 1.36 0 0 0 5.40 12.03 L3.75 13.34 A1.27 1.27 0 0 1 1.75 12.34 L1.75 6.68 C1.75 2.45 2.43 1.75 6.59 1.75 Z"/><circle cx="5.09" cy="6.75" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="6.75" r="1" fill="currentColor" stroke="none"/><circle cx="10.90" cy="6.75" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="5.09" cy="6.75" r="1" fill="#000"/><circle cx="8" cy="6.75" r="1" fill="#000"/><circle cx="10.90" cy="6.75" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.45 14.25 6.68 L14.25 7.43 C14.25 11.13 13.64 11.75 10.00 11.75 L6.22 11.75 A1.36 1.36 0 0 0 5.40 12.03 L3.75 13.34 A1.27 1.27 0 0 1 1.75 12.34 L1.75 6.68 C1.75 2.45 2.43 1.75 6.59 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message square more (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageSquareMoreIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
