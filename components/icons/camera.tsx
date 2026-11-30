import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.25 6 L5.91 6 A1 1 0 0 0 6.78 5.54 L7.39 4.57 A1.25 1.25 0 0 1 8.48 4 L11.51 4 A1.25 1.25 0 0 1 12.60 4.57 L13.21 5.54 A1 1 0 0 0 14.08 6 L15.75 6 C17.68 6 18 6.34 18 8.41 L18 11.5 C18 16.21 17.27 17 12.87 17 L7.12 17 C2.72 17 2 16.21 2 11.5 L2 8.41 C2 6.34 2.32 6 4.25 6 Z"/><circle cx="10" cy="11.36" r="3"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7 11.36 A3 3 0 1 0 13 11.36 A3 3 0 1 0 7 11.36 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.25 6 L5.91 6 A1 1 0 0 0 6.78 5.54 L7.39 4.57 A1.25 1.25 0 0 1 8.48 4 L11.51 4 A1.25 1.25 0 0 1 12.60 4.57 L13.21 5.54 A1 1 0 0 0 14.08 6 L15.75 6 C17.68 6 18 6.34 18 8.41 L18 11.5 C18 16.21 17.27 17 12.87 17 L7.12 17 C2.72 17 2 16.21 2 11.5 L2 8.41 C2 6.34 2.32 6 4.25 6 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.50 5.25 L4.80 5.25 A0.8 0.8 0 0 0 5.48 4.79 L5.96 3.82 A1 1 0 0 1 6.81 3.25 L9.18 3.25 A1 1 0 0 1 10.03 3.82 L10.51 4.79 A0.8 0.8 0 0 0 11.19 5.25 L12.49 5.25 C14.00 5.25 14.25 5.5 14.25 7.00 L14.25 9.25 C14.25 12.68 13.68 13.25 10.24 13.25 L5.75 13.25 C2.31 13.25 1.75 12.68 1.75 9.25 L1.75 7.00 C1.75 5.5 2 5.25 3.50 5.25 Z"/><circle cx="8" cy="9.15" r="2.4"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.65 9.15 A2.4 2.4 0 1 0 10.34 9.15 A2.4 2.4 0 1 0 5.65 9.15 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.50 5.25 L4.80 5.25 A0.8 0.8 0 0 0 5.48 4.79 L5.96 3.82 A1 1 0 0 1 6.81 3.25 L9.18 3.25 A1 1 0 0 1 10.03 3.82 L10.51 4.79 A0.8 0.8 0 0 0 11.19 5.25 L12.49 5.25 C14.00 5.25 14.25 5.5 14.25 7.00 L14.25 9.25 C14.25 12.68 13.68 13.25 10.24 13.25 L5.75 13.25 C2.31 13.25 1.75 12.68 1.75 9.25 L1.75 7.00 C1.75 5.5 2 5.25 3.50 5.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Camera (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CameraIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
