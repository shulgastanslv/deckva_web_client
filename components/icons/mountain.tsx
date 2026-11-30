import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.15 14.92 L6.57 6.82 A1.40 1.40 0 0 1 9.01 6.78 L10.81 9.84 A0.84 0.84 0 0 0 12.16 9.97 L12.66 9.42 A1.35 1.35 0 0 1 14.85 9.66 L17.80 14.90 A1.40 1.40 0 0 1 16.58 17 L3.38 17 A1.40 1.40 0 0 1 2.15 14.92 Z"/><path d="M5.39 9.03 L6.23 9.71 C6.62 10.03 7.19 10.03 7.58 9.70 L8.04 9.32 C8.35 9.06 8.81 9.08 9.10 9.36 L9.71 9.98"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.39 9.03 L6.23 9.71 C6.62 10.03 7.19 10.03 7.58 9.70 L8.04 9.32 C8.35 9.06 8.81 9.08 9.10 9.36 L9.71 9.98" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.15 14.92 L6.57 6.82 A1.40 1.40 0 0 1 9.01 6.78 L10.81 9.84 A0.84 0.84 0 0 0 12.16 9.97 L12.66 9.42 A1.35 1.35 0 0 1 14.85 9.66 L17.80 14.90 A1.40 1.40 0 0 1 16.58 17 L3.38 17 A1.40 1.40 0 0 1 2.15 14.92 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.72 12.09 L5.25 5.60 A1.12 1.12 0 0 1 7.21 5.57 L8.65 8.02 A0.67 0.67 0 0 0 9.73 8.13 L10.13 7.69 A1.08 1.08 0 0 1 11.88 7.88 L14.24 12.07 A1.12 1.12 0 0 1 13.26 13.75 L2.70 13.75 A1.12 1.12 0 0 1 1.72 12.09 Z"/><path d="M4.31 7.37 L4.98 7.91 C5.30 8.17 5.75 8.17 6.07 7.91 L6.43 7.60 C6.68 7.4 7.05 7.41 7.28 7.64 L7.77 8.13"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.31 7.37 L4.98 7.91 C5.30 8.17 5.75 8.17 6.07 7.91 L6.43 7.60 C6.68 7.4 7.05 7.41 7.28 7.64 L7.77 8.13" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.72 12.09 L5.25 5.60 A1.12 1.12 0 0 1 7.21 5.57 L8.65 8.02 A0.67 0.67 0 0 0 9.73 8.13 L10.13 7.69 A1.08 1.08 0 0 1 11.88 7.88 L14.24 12.07 A1.12 1.12 0 0 1 13.26 13.75 L2.70 13.75 A1.12 1.12 0 0 1 1.72 12.09 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mountain (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MountainIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
