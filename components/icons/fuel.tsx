import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.38 3 L7.61 3 C10.52 3 11 3.43 11 6.03 L11 13.9 C11 16.56 10.52 17 7.61 17 L6.38 17 C3.48 17 3 16.56 3 13.9 L3 6.03 C3 3.43 3.48 3 6.38 3 Z"/><path d="M3 8 L11 8 M1.98 17 L12 17"/><path d="M11 11 L12.25 11 A1.77 1.77 0 0 1 14 12.55 L14 14.55 A1.77 1.77 0 0 0 18 14.55 L18 7.13 L15.14 4.95"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M1.47 8 L12.75 8" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.38 3 L7.61 3 C10.52 3 11 3.43 11 6.03 L11 13.9 C11 16.56 10.52 17 7.61 17 L6.38 17 C3.48 17 3 16.56 3 13.9 L3 6.03 C3 3.43 3.48 3 6.38 3 Z" fill="currentColor"/></g><path d="M1.98 17 L12 17"/><path d="M11 11 L12.25 11 A1.77 1.77 0 0 1 14 12.55 L14 14.55 A1.77 1.77 0 0 0 18 14.55 L18 7.13 L15.14 4.95"/>';
const o16 = '<path d="M5.21 2.25 L6.29 2.25 C8.83 2.25 9.25 2.63 9.25 4.98 L9.25 10.90 C9.25 13.34 8.83 13.75 6.29 13.75 L5.21 13.75 C2.67 13.75 2.25 13.34 2.25 10.90 L2.25 4.98 C2.25 2.63 2.67 2.25 5.21 2.25 Z"/><path d="M2.25 6.75 L9.25 6.75 M1.43 13.75 L9.91 13.75"/><path d="M9.25 8.25 L10.08 8.25 A1.42 1.42 0 0 1 11.25 9.67 L11.25 11.50 A1.42 1.42 0 0 0 14.25 11.50 L14.25 5.96 L12.10 4.01"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.03 6.75 L10.41 6.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.21 2.25 L6.29 2.25 C8.83 2.25 9.25 2.63 9.25 4.98 L9.25 10.90 C9.25 13.34 8.83 13.75 6.29 13.75 L5.21 13.75 C2.67 13.75 2.25 13.34 2.25 10.90 L2.25 4.98 C2.25 2.63 2.67 2.25 5.21 2.25 Z" fill="currentColor"/></g><path d="M1.43 13.75 L9.91 13.75"/><path d="M9.25 8.25 L10.08 8.25 A1.42 1.42 0 0 1 11.25 9.67 L11.25 11.50 A1.42 1.42 0 0 0 14.25 11.50 L14.25 5.96 L12.10 4.01"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Fuel (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FuelIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
