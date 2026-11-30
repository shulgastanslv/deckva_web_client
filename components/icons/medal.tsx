import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.66 12.4 A5.33 5.33 0 1 0 15.33 12.4 A5.33 5.33 0 1 0 4.66 12.4 Z"/><path d="M10 10.53 L10 14.26"/><path d="M4.66 1.73 L7.33 7.6 M7.33 1.73 L8.87 4.81 C9.33 5.74 10.66 5.74 11.12 4.81 L12.66 1.73 M15.33 1.73 L12.66 7.6"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 10.53 L10 14.26" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.66 12.4 A5.33 5.33 0 1 0 15.33 12.4 A5.33 5.33 0 1 0 4.66 12.4 Z" fill="currentColor"/></g><path d="M4.66 1.73 L7.33 7.6 M7.33 1.73 L8.87 4.81 C9.33 5.74 10.66 5.74 11.12 4.81 L12.66 1.73 M15.33 1.73 L12.66 7.6"/>';
const o16 = '<path d="M3.98 9.92 A4.26 4.26 0 1 0 12.51 9.92 A4.26 4.26 0 1 0 3.98 9.92 Z"/><path d="M8.25 8.42 L8.25 11.41"/><path d="M3.98 1.38 L6.11 6.08 M6.11 1.38 L7.34 3.85 C7.72 4.59 8.78 4.59 9.15 3.85 L10.38 1.38 M12.51 1.38 L10.38 6.08"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 8.42 L8.25 11.41" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.98 9.92 A4.26 4.26 0 1 0 12.51 9.92 A4.26 4.26 0 1 0 3.98 9.92 Z" fill="currentColor"/></g><path d="M3.98 1.38 L6.11 6.08 M6.11 1.38 L7.34 3.85 C7.72 4.59 8.78 4.59 9.15 3.85 L10.38 1.38 M12.51 1.38 L10.38 6.08"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Medal (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MedalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
