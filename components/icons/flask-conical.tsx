import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.8 2 L12.2 2 A0.67 0.67 0 0 1 13 2.64 L13 6.59 A1.96 1.96 0 0 0 13.26 7.53 L16.98 13.77 A2.52 2.52 0 0 1 14.79 18 L5.20 18 A2.52 2.52 0 0 1 3.02 13.77 L6.73 7.53 A1.96 1.96 0 0 0 7 6.59 L7 2.64 A0.67 0.67 0 0 1 7.8 2 Z"/><path d="M5.59 2 L14.40 2"/><path d="M3.46 13 L16.53 13"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M1.66 13 L18.33 13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.8 2 L12.2 2 A0.67 0.67 0 0 1 13 2.64 L13 6.59 A1.96 1.96 0 0 0 13.26 7.53 L16.98 13.77 A2.52 2.52 0 0 1 14.79 18 L5.20 18 A2.52 2.52 0 0 1 3.02 13.77 L6.73 7.53 A1.96 1.96 0 0 0 7 6.59 L7 2.64 A0.67 0.67 0 0 1 7.8 2 Z" fill="currentColor"/></g><path d="M5.59 2 L14.40 2"/>';
const o16 = '<path d="M6.35 1.25 L9.65 1.25 A0.53 0.53 0 0 1 10.25 1.80 L10.25 5.21 A1.57 1.57 0 0 0 10.46 6.03 L13.43 11.29 A2.02 2.02 0 0 1 11.68 14.25 L4.31 14.25 A2.02 2.02 0 0 1 2.56 11.29 L5.53 6.03 A1.57 1.57 0 0 0 5.75 5.21 L5.75 1.80 A0.53 0.53 0 0 1 6.35 1.25 Z"/><path d="M4.62 1.25 L11.37 1.25"/><path d="M2.92 10.75 L13.07 10.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.48 10.75 L14.51 10.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.35 1.25 L9.65 1.25 A0.53 0.53 0 0 1 10.25 1.80 L10.25 5.21 A1.57 1.57 0 0 0 10.46 6.03 L13.43 11.29 A2.02 2.02 0 0 1 11.68 14.25 L4.31 14.25 A2.02 2.02 0 0 1 2.56 11.29 L5.53 6.03 A1.57 1.57 0 0 0 5.75 5.21 L5.75 1.80 A0.53 0.53 0 0 1 6.35 1.25 Z" fill="currentColor"/></g><path d="M4.62 1.25 L11.37 1.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Flask conical (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FlaskConicalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
