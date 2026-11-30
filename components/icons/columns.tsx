import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.78 3 L12.21 3 C17.17 3 18 3.82 18 8.84 L18 11.15 C18 16.17 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.17 2 11.15 L2 8.84 C2 3.82 2.82 3 7.78 3 Z"/><path d="M10 3 L10 17"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 1.4 L10 18.6" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.78 3 L12.21 3 C17.17 3 18 3.82 18 8.84 L18 11.15 C18 16.17 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.17 2 11.15 L2 8.84 C2 3.82 2.82 3 7.78 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.45 2.25 L9.91 2.25 C13.63 2.25 14.25 2.93 14.25 7.04 L14.25 8.95 C14.25 13.06 13.63 13.75 9.91 13.75 L6.45 13.75 C2.41 13.75 1.75 13.06 1.75 8.95 L1.75 7.04 C1.75 2.93 2.41 2.25 6.45 2.25 Z"/><path d="M8.25 2.25 L8.25 13.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 0.97 L8.25 15.03" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.45 2.25 L9.91 2.25 C13.63 2.25 14.25 2.93 14.25 7.04 L14.25 8.95 C14.25 13.06 13.63 13.75 9.91 13.75 L6.45 13.75 C2.41 13.75 1.75 13.06 1.75 8.95 L1.75 7.04 C1.75 2.93 2.41 2.25 6.45 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Columns (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ColumnsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
