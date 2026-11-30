import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.07 2 L10.92 2 C15.28 2 16 2.75 16 7.30 L16 13.47 A1.99 1.99 0 0 1 13.06 15.15 L11.02 13.79 A1.99 1.99 0 0 0 8.97 13.79 L6.93 15.15 A1.99 1.99 0 0 1 4 13.47 L4 7.30 C4 2.75 4.72 2 9.07 2 Z"/><path d="M7 7.13 L8.2 8.38 C8.74 8.95 9.62 8.95 10.16 8.38 L13 5.42"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7 7.13 L8.2 8.38 C8.74 8.95 9.62 8.95 10.16 8.38 L13 5.42" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M9.07 2 L10.92 2 C15.28 2 16 2.75 16 7.30 L16 13.47 A1.99 1.99 0 0 1 13.06 15.15 L11.02 13.79 A1.99 1.99 0 0 0 8.97 13.79 L6.93 15.15 A1.99 1.99 0 0 1 4 13.47 L4 7.30 C4 2.75 4.72 2 9.07 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M7.18 1.75 L8.81 1.75 C12.62 1.75 13.25 2.35 13.25 5.99 L13.25 10.92 A1.59 1.59 0 0 1 10.68 12.27 L8.89 11.18 A1.59 1.59 0 0 0 7.10 11.18 L5.31 12.27 A1.59 1.59 0 0 1 2.75 10.92 L2.75 5.99 C2.75 2.35 3.38 1.75 7.18 1.75 Z"/><path d="M5.37 5.85 L6.42 6.85 C6.89 7.31 7.66 7.31 8.14 6.85 L10.62 4.48"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.37 5.85 L6.42 6.85 C6.89 7.31 7.66 7.31 8.14 6.85 L10.62 4.48" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.18 1.75 L8.81 1.75 C12.62 1.75 13.25 2.35 13.25 5.99 L13.25 10.92 A1.59 1.59 0 0 1 10.68 12.27 L8.89 11.18 A1.59 1.59 0 0 0 7.10 11.18 L5.31 12.27 A1.59 1.59 0 0 1 2.75 10.92 L2.75 5.99 C2.75 2.35 3.38 1.75 7.18 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bookmark check (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BookmarkCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
