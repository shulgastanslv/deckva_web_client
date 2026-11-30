import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.3 5 L18.7 5 M8 5 L8 4.25 A1.71 1.71 0 0 1 9.87 2 L11.12 2 A1.71 1.71 0 0 1 13 4.25 L13 5"/><path d="M4.29 5 L5.26 13.86 C5.65 17.41 6.34 18 10.30 18 L10.69 18 C14.65 18 15.34 17.41 15.73 13.86 L16.70 5"/><path d="M8.31 8.79 L8.62 14.20 M12.68 8.79 L12.37 14.20"/>';
const s20 = '<path d="M2.3 5 L18.7 5 M8 5 L8 4.25 A1.71 1.71 0 0 1 9.87 2 L11.12 2 A1.71 1.71 0 0 1 13 4.25 L13 5"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.31 8.79 L8.62 14.20 M12.68 8.79 L12.37 14.20" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.29 5 L5.26 13.86 C5.65 17.41 6.34 18 10.30 18 L10.69 18 C14.65 18 15.34 17.41 15.73 13.86 L16.70 5 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.69 3.75 L14.81 3.75 M6.25 3.75 L6.25 3.25 A1.36 1.36 0 0 1 7.75 1.75 L8.75 1.75 A1.36 1.36 0 0 1 10.25 3.25 L10.25 3.75"/><path d="M3.28 3.75 L4.06 11.24 C4.37 14.25 4.92 14.75 8.09 14.75 L8.40 14.75 C11.57 14.75 12.12 14.25 12.43 11.24 L13.21 3.75"/><path d="M6.5 6.95 L6.75 11.54 M10 6.95 L9.75 11.54"/>';
const s16 = '<path d="M1.69 3.75 L14.81 3.75 M6.25 3.75 L6.25 3.25 A1.36 1.36 0 0 1 7.75 1.75 L8.75 1.75 A1.36 1.36 0 0 1 10.25 3.25 L10.25 3.75"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.5 6.95 L6.75 11.54 M10 6.95 L9.75 11.54" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.28 3.75 L4.06 11.24 C4.37 14.25 4.92 14.75 8.09 14.75 L8.40 14.75 C11.57 14.75 12.12 14.25 12.43 11.24 L13.21 3.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Trash (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TrashIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
