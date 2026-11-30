import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 9.65 A8 8 0 1 0 18 9.65 A8 8 0 1 0 2 9.65 Z"/><path d="M5.58 8 L14.41 8 M10 8 L10 10.36 C10 10.80 9.87 11.22 9.62 11.59 L7.79 14.34 M9.90 11.00 L12.20 14.34"/><circle cx="10" cy="5.24" r="1.37" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.58 8 L14.41 8 M10 8 L10 10.36 C10 10.80 9.87 11.22 9.62 11.59 L7.79 14.34 M9.90 11.00 L12.20 14.34" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10" cy="5.24" r="1.37" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2 9.65 A8 8 0 1 0 18 9.65 A8 8 0 1 0 2 9.65 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.85 8.07 A6.4 6.4 0 1 0 14.65 8.07 A6.4 6.4 0 1 0 1.85 8.07 Z"/><path d="M4.71 6.75 L11.78 6.75 M8.25 6.75 L8.25 8.64 C8.25 8.99 8.14 9.33 7.95 9.62 L6.48 11.82 M8.17 9.15 L10.01 11.82"/><circle cx="8.25" cy="4.54" r="1.10" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.71 6.75 L11.78 6.75 M8.25 6.75 L8.25 8.64 C8.25 8.99 8.14 9.33 7.95 9.62 L6.48 11.82 M8.17 9.15 L10.01 11.82" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8.25" cy="4.54" r="1.10" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M1.85 8.07 A6.4 6.4 0 1 0 14.65 8.07 A6.4 6.4 0 1 0 1.85 8.07 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Accessibility (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AccessibilityIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
