import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.26 9.36 L6.05 5.39 A1.25 1.25 0 0 1 6.98 5 L13.71 5 C17.39 5 18 5.57 18 9.06 L18 10.94 C18 14.42 17.39 15 13.71 15 L6.98 15 A1.25 1.25 0 0 1 6.05 14.60 L2.26 10.63 A1.00 1.00 0 0 1 2.26 9.36 Z"/><path d="M9.95 7.85 L14.47 12.14 M14.47 7.85 L9.95 12.14"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9.95 7.85 L14.47 12.14 M14.47 7.85 L9.95 12.14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.26 9.36 L6.05 5.39 A1.25 1.25 0 0 1 6.98 5 L13.71 5 C17.39 5 18 5.57 18 9.06 L18 10.94 C18 14.42 17.39 15 13.71 15 L6.98 15 A1.25 1.25 0 0 1 6.05 14.60 L2.26 10.63 A1.00 1.00 0 0 1 2.26 9.36 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.65 7.45 L4.69 4.08 A1.00 1.00 0 0 1 5.44 3.75 L10.81 3.75 C13.76 3.75 14.25 4.24 14.25 7.20 L14.25 8.79 C14.25 11.76 13.76 12.25 10.81 12.25 L5.44 12.25 A1.00 1.00 0 0 1 4.69 11.91 L1.65 8.54 A0.80 0.80 0 0 1 1.65 7.45 Z"/><path d="M7.81 6.17 L11.43 9.82 M11.43 6.17 L7.81 9.82"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.81 6.17 L11.43 9.82 M11.43 6.17 L7.81 9.82" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.65 7.45 L4.69 4.08 A1.00 1.00 0 0 1 5.44 3.75 L10.81 3.75 C13.76 3.75 14.25 4.24 14.25 7.20 L14.25 8.79 C14.25 11.76 13.76 12.25 10.81 12.25 L5.44 12.25 A1.00 1.00 0 0 1 4.69 11.91 L1.65 8.54 A0.80 0.80 0 0 1 1.65 7.45 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Delete (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DeleteIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
