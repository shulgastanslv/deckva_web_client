import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.03 15.73 L5.91 9.53 C6.81 7.59 7.30 7.36 9.38 7.88 L9.38 7.88 C11.45 8.39 11.88 8.82 12.40 10.90 L12.40 10.90 C12.92 12.97 12.68 13.47 10.74 14.37 L4.55 17.24 A1.14 1.14 0 0 1 3.03 15.73 Z"/><path d="M5.95 9.89 L7.93 11.87 M7.20 15.98 L5.75 14.53"/><path d="M11.99 8.29 L16.84 3.44 M12.28 6.86 L13.99 2.02 M13.42 8.00 L18.26 6.29"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M4.74 8.68 L7.93 11.87 M8.41 17.19 L5.75 14.53" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.03 15.73 L5.91 9.53 C6.81 7.59 7.30 7.36 9.38 7.88 L9.38 7.88 C11.45 8.39 11.88 8.82 12.40 10.90 L12.40 10.90 C12.92 12.97 12.68 13.47 10.74 14.37 L4.55 17.24 A1.14 1.14 0 0 1 3.03 15.73 Z" fill="currentColor"/></g><path d="M11.99 8.29 L16.84 3.44 M12.28 6.86 L13.99 2.02 M13.42 8.00 L18.26 6.29"/>';
const o16 = '<path d="M2.42 12.58 L4.73 7.63 C5.45 6.07 5.84 5.89 7.50 6.30 L7.50 6.30 C9.16 6.72 9.50 7.06 9.92 8.72 L9.92 8.72 C10.33 10.38 10.15 10.77 8.59 11.49 L3.64 13.79 A0.91 0.91 0 0 1 2.42 12.58 Z"/><path d="M4.76 7.91 L6.34 9.49 M5.76 12.78 L4.60 11.62"/><path d="M9.59 6.63 L13.47 2.75 M9.82 5.49 L11.19 1.61 M10.73 6.40 L14.61 5.03"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M3.79 6.94 L6.34 9.49 M6.73 13.75 L4.60 11.62" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.42 12.58 L4.73 7.63 C5.45 6.07 5.84 5.89 7.50 6.30 L7.50 6.30 C9.16 6.72 9.50 7.06 9.92 8.72 L9.92 8.72 C10.33 10.38 10.15 10.77 8.59 11.49 L3.64 13.79 A0.91 0.91 0 0 1 2.42 12.58 Z" fill="currentColor"/></g><path d="M9.59 6.63 L13.47 2.75 M9.82 5.49 L11.19 1.61 M10.73 6.40 L14.61 5.03"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Carrot (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CarrotIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
