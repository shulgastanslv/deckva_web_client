import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 4.84 L10 4.84 A4.61 4.61 0 0 1 15 9.45 L15 13.79 A4.61 4.61 0 0 1 10 18.40 L10 18.40 A4.61 4.61 0 0 1 5 13.79 L5 9.45 A4.61 4.61 0 0 1 10 4.84 Z"/><path d="M10 9.45 L10 15.42"/><path d="M5 10 L2.01 10 M15 10 L17.98 10 M5.17 14.06 L2.28 15.42 M14.82 14.06 L17.71 15.42 M7.35 2.40 L8.23 3.76 M12.64 2.40 L11.76 3.76"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 9.45 L10 15.42" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 4.84 L10 4.84 A4.61 4.61 0 0 1 15 9.45 L15 13.79 A4.61 4.61 0 0 1 10 18.40 L10 18.40 A4.61 4.61 0 0 1 5 13.79 L5 9.45 A4.61 4.61 0 0 1 10 4.84 Z" fill="currentColor"/></g><path d="M5 10 L2.01 10 M15 10 L17.98 10 M5.17 14.06 L2.28 15.42 M14.82 14.06 L17.71 15.42 M7.35 2.40 L8.23 3.76 M12.64 2.40 L11.76 3.76"/>';
const o16 = '<path d="M8.25 3.62 L8.25 3.62 A3.68 3.68 0 0 1 11.75 7.31 L11.75 10.78 A3.68 3.68 0 0 1 8.25 14.47 L8.25 14.47 A3.68 3.68 0 0 1 4.25 10.78 L4.25 7.31 A3.68 3.68 0 0 1 8.25 3.62 Z"/><path d="M8.25 7.31 L8.25 12.08"/><path d="M4.25 7.75 L1.86 7.75 M11.75 7.75 L14.13 7.75 M4.39 11.00 L2.08 12.08 M11.62 11.00 L13.91 12.08 M6.13 1.67 L6.83 2.76 M10.10 1.67 L9.48 2.76"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 7.31 L8.25 12.08" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.25 3.62 L8.25 3.62 A3.68 3.68 0 0 1 11.75 7.31 L11.75 10.78 A3.68 3.68 0 0 1 8.25 14.47 L8.25 14.47 A3.68 3.68 0 0 1 4.25 10.78 L4.25 7.31 A3.68 3.68 0 0 1 8.25 3.62 Z" fill="currentColor"/></g><path d="M4.25 7.75 L1.86 7.75 M11.75 7.75 L14.13 7.75 M4.39 11.00 L2.08 12.08 M11.62 11.00 L13.91 12.08 M6.13 1.67 L6.83 2.76 M10.10 1.67 L9.48 2.76"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bug (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BugIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
