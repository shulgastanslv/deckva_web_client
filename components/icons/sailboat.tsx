import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9 2.23 C13.33 4.67 16.05 8.20 16.86 12 L9 12 Z"/><path d="M9 4.67 C6.55 6.84 4.39 9.28 3.30 12 L9 12 Z"/><path d="M9 12 L9 14"/><path d="M1.67 14 L17.40 14 L15.50 16.85 A2.44 2.44 0 0 1 13.44 18 L5.63 18 A2.44 2.44 0 0 1 3.57 16.85 Z"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9 1.42 L9 13.11" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M9 2.23 C13.33 4.67 16.05 8.20 16.86 12 L9 12 Z" fill="currentColor"/><path d="M9 4.67 C6.55 6.84 4.39 9.28 3.30 12 L9 12 Z" fill="currentColor"/></g><path d="M9 12 L9 14"/><path d="M1.67 14 L17.40 14 L15.50 16.85 A2.44 2.44 0 0 1 13.44 18 L5.63 18 A2.44 2.44 0 0 1 3.57 16.85 Z" fill="currentColor"/>';
const o16 = '<path d="M7.75 1.94 C11.22 3.89 13.39 6.71 14.04 9.75 L7.75 9.75 Z"/><path d="M7.75 3.89 C5.79 5.62 4.06 7.58 3.19 9.75 L7.75 9.75 Z"/><path d="M7.75 9.75 L7.75 11.25"/><path d="M1.89 11.25 L14.47 11.25 L12.95 13.75 A1.95 1.95 0 0 1 11.30 14.75 L5.06 14.75 A1.95 1.95 0 0 1 3.41 13.75 Z"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.75 1.28 L7.75 10.58" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.75 1.94 C11.22 3.89 13.39 6.71 14.04 9.75 L7.75 9.75 Z" fill="currentColor"/><path d="M7.75 3.89 C5.79 5.62 4.06 7.58 3.19 9.75 L7.75 9.75 Z" fill="currentColor"/></g><path d="M7.75 9.75 L7.75 11.25"/><path d="M1.89 11.25 L14.47 11.25 L12.95 13.75 A1.95 1.95 0 0 1 11.30 14.75 L5.06 14.75 A1.95 1.95 0 0 1 3.41 13.75 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Sailboat (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SailboatIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
