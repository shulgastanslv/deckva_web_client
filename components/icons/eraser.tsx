import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.59 8.56 L10.07 4.08 C12.16 2 12.85 2 14.93 4.08 L14.93 4.08 C17.01 6.16 17.01 6.85 14.93 8.94 L10.45 13.42 C8.36 15.50 7.67 15.50 5.59 13.42 L5.59 13.42 C3.51 11.34 3.51 10.65 5.59 8.56 Z"/><path d="M6.52 7.63 L11.38 12.49"/><path d="M10 18 L17.13 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.52 7.63 L11.38 12.49" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.59 8.56 L10.07 4.08 C12.16 2 12.85 2 14.93 4.08 L14.93 4.08 C17.01 6.16 17.01 6.85 14.93 8.94 L10.45 13.42 C8.36 15.50 7.67 15.50 5.59 13.42 L5.59 13.42 C3.51 11.34 3.51 10.65 5.59 8.56 Z" fill="currentColor"/></g><path d="M10 18 L17.13 18"/>';
const o16 = '<path d="M4.47 6.70 L8.06 3.11 C9.72 1.45 10.28 1.45 11.94 3.11 L11.94 3.11 C13.61 4.78 13.61 5.33 11.94 7.00 L8.36 10.58 C6.69 12.25 6.14 12.25 4.47 10.58 L4.47 10.58 C2.80 8.92 2.80 8.37 4.47 6.70 Z"/><path d="M5.22 5.95 L9.10 9.84"/><path d="M8 14.25 L13.70 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.22 5.95 L9.10 9.84" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.47 6.70 L8.06 3.11 C9.72 1.45 10.28 1.45 11.94 3.11 L11.94 3.11 C13.61 4.78 13.61 5.33 11.94 7.00 L8.36 10.58 C6.69 12.25 6.14 12.25 4.47 10.58 L4.47 10.58 C2.80 8.92 2.80 8.37 4.47 6.70 Z" fill="currentColor"/></g><path d="M8 14.25 L13.70 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Eraser (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function EraserIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
