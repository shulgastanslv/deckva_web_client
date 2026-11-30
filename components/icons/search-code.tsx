import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="8.59" cy="8.59" r="7.01"/><path d="M13.93 13.93 L17.57 17.57"/><path d="M6.91 6.63 L5.83 7.71 C5.34 8.2 5.34 8.99 5.83 9.48 L6.91 10.56 M10.28 6.63 L11.36 7.71 C11.84 8.2 11.84 8.99 11.36 9.48 L10.28 10.56"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.91 6.63 L5.83 7.71 C5.34 8.2 5.34 8.99 5.83 9.48 L6.91 10.56 M10.28 6.63 L11.36 7.71 C11.84 8.2 11.84 8.99 11.36 9.48 L10.28 10.56" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.57 8.59 A7.01 7.01 0 1 0 15.61 8.59 A7.01 7.01 0 1 0 1.57 8.59 Z" fill="currentColor"/></g><path d="M13.93 13.93 L17.57 17.57"/>';
const o16 = '<circle cx="6.87" cy="6.87" r="5.61"/><path d="M11.14 11.14 L14.06 14.06"/><path d="M5.53 5.30 L4.66 6.17 C4.27 6.56 4.27 7.19 4.66 7.58 L5.53 8.44 M8.22 5.30 L9.09 6.17 C9.47 6.56 9.47 7.19 9.09 7.58 L8.22 8.44"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.53 5.30 L4.66 6.17 C4.27 6.56 4.27 7.19 4.66 7.58 L5.53 8.44 M8.22 5.30 L9.09 6.17 C9.47 6.56 9.47 7.19 9.09 7.58 L8.22 8.44" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.26 6.87 A5.61 5.61 0 1 0 12.49 6.87 A5.61 5.61 0 1 0 1.26 6.87 Z" fill="currentColor"/></g><path d="M11.14 11.14 L14.06 14.06"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Search code (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SearchCodeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
