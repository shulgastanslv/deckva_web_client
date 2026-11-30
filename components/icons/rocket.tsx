import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.38 C13.02 4.45 14.17 8.06 13.39 13.22 A1.03 1.03 0 0 1 12.34 14 L7.65 14 A1.03 1.03 0 0 1 6.60 13.22 C5.82 8.06 6.97 4.45 10 2.38 Z"/><path d="M6.71 9.87 L4.26 12.19 A1.03 1.03 0 0 0 4 12.86 L4 15.03 L6.76 13.58 M13.28 9.87 L15.73 12.19 A1.03 1.03 0 0 1 16 12.86 L16 15.03 L13.23 13.58"/><circle cx="10" cy="7.80" r="1.80"/><path d="M10 16.32 L10 18.38"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="7.80" r="1.80" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M10 2.38 C13.02 4.45 14.17 8.06 13.39 13.22 A1.03 1.03 0 0 1 12.34 14 L7.65 14 A1.03 1.03 0 0 1 6.60 13.22 C5.82 8.06 6.97 4.45 10 2.38 Z" fill="currentColor"/></g><path d="M6.71 9.87 L4.26 12.19 A1.03 1.03 0 0 0 4 12.86 L4 15.03 L6.76 13.58 M13.28 9.87 L15.73 12.19 A1.03 1.03 0 0 1 16 12.86 L16 15.03 L13.23 13.58"/><path d="M10 16.32 L10 18.38"/>';
const o16 = '<path d="M8.25 1.46 C10.52 3.11 11.38 6.00 10.79 10.13 A0.82 0.82 0 0 1 10.01 10.75 L6.29 10.75 A0.82 0.82 0 0 1 5.42 10.13 C4.77 6.00 5.72 3.11 8.25 1.46 Z"/><path d="M5.51 7.44 L3.46 9.30 A0.82 0.82 0 0 0 3.25 9.84 L3.25 11.57 L5.55 10.42 M10.71 7.44 L12.55 9.30 A0.82 0.82 0 0 1 12.75 9.84 L12.75 11.57 L10.67 10.42"/><circle cx="8.25" cy="5.79" r="1.44"/><path d="M8.25 12.60 L8.25 14.26"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="8.25" cy="5.79" r="1.44" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M8.25 1.46 C10.52 3.11 11.38 6.00 10.79 10.13 A0.82 0.82 0 0 1 10.01 10.75 L6.29 10.75 A0.82 0.82 0 0 1 5.42 10.13 C4.77 6.00 5.72 3.11 8.25 1.46 Z" fill="currentColor"/></g><path d="M5.51 7.44 L3.46 9.30 A0.82 0.82 0 0 0 3.25 9.84 L3.25 11.57 L5.55 10.42 M10.71 7.44 L12.55 9.30 A0.82 0.82 0 0 1 12.75 9.84 L12.75 11.57 L10.67 10.42"/><path d="M8.25 12.60 L8.25 14.26"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Rocket (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RocketIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
