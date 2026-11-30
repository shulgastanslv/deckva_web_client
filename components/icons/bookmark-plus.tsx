import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.07 2 L10.92 2 C15.28 2 16 2.79 16 7.58 L16 13.77 A1.99 1.99 0 0 1 13.06 15.45 L11.02 14.09 A1.99 1.99 0 0 0 8.97 14.09 L6.93 15.45 A1.99 1.99 0 0 1 4 13.77 L4 7.58 C4 2.79 4.72 2 9.07 2 Z"/><path d="M10 5.3 L10 10.56 M7.54 8 L12.45 8"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 5.3 L10 10.56 M7.54 8 L12.45 8" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M9.07 2 L10.92 2 C15.28 2 16 2.79 16 7.58 L16 13.77 A1.99 1.99 0 0 1 13.06 15.45 L11.02 14.09 A1.99 1.99 0 0 0 8.97 14.09 L6.93 15.45 A1.99 1.99 0 0 1 4 13.77 L4 7.58 C4 2.79 4.72 2 9.07 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M7.4 1.75 L9.02 1.75 C12.65 1.75 13.25 2.34 13.25 5.93 L13.25 10.86 A1.59 1.59 0 0 1 10.80 12.21 L9.10 11.12 A1.59 1.59 0 0 0 7.31 11.12 L5.44 12.21 A1.59 1.59 0 0 1 2.75 10.86 L2.75 5.93 C2.75 2.34 3.41 1.75 7.4 1.75 Z"/><path d="M8.25 4.22 L8.25 8.30 M6 6.25 L10.29 6.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 4.22 L8.25 8.30 M6 6.25 L10.29 6.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.4 1.75 L9.02 1.75 C12.65 1.75 13.25 2.34 13.25 5.93 L13.25 10.86 A1.59 1.59 0 0 1 10.80 12.21 L9.10 11.12 A1.59 1.59 0 0 0 7.31 11.12 L5.44 12.21 A1.59 1.59 0 0 1 2.75 10.86 L2.75 5.93 C2.75 2.34 3.41 1.75 7.4 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bookmark plus (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BookmarkPlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
