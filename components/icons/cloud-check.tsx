import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.87 16.96 C3.6 16.96 2 15.26 2 13.09 C2 11.08 3.49 9.48 5.40 9.27 C5.97 6.33 8.14 4.32 10.92 4.32 C14.02 4.32 16.45 6.85 16.45 10 L16.45 10.15 C17.38 10.77 18 11.85 18 13.09 C18 15.21 16.34 16.96 14.23 16.96 Z"/><path d="M7.35 11.15 L9.20 13.00 L13.15 8.70"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.35 11.15 L9.20 13.00 L13.15 8.70" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.87 16.96 C3.6 16.96 2 15.26 2 13.09 C2 11.08 3.49 9.48 5.40 9.27 C5.97 6.33 8.14 4.32 10.92 4.32 C14.02 4.32 16.45 6.85 16.45 10 L16.45 10.15 C17.38 10.77 18 11.85 18 13.09 C18 15.21 16.34 16.96 14.23 16.96 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.69 13.57 C2.88 13.57 1.6 12.21 1.6 10.47 C1.6 8.86 2.79 7.58 4.32 7.42 C4.77 5.06 6.51 3.45 8.74 3.45 C11.22 3.45 13.16 5.48 13.16 8 L13.16 8.12 C13.90 8.61 14.4 9.48 14.4 10.47 C14.4 12.17 13.07 13.57 11.38 13.57 Z"/><path d="M5.88 8.92 L7.36 10.40 L10.52 6.96"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.88 8.92 L7.36 10.40 L10.52 6.96" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.69 13.57 C2.88 13.57 1.6 12.21 1.6 10.47 C1.6 8.86 2.79 7.58 4.32 7.42 C4.77 5.06 6.51 3.45 8.74 3.45 C11.22 3.45 13.16 5.48 13.16 8 L13.16 8.12 C13.90 8.61 14.4 9.48 14.4 10.47 C14.4 12.17 13.07 13.57 11.38 13.57 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Cloud check (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CloudCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
