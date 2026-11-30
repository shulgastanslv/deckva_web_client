import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.89 7.20 L9.32 3.66 A1.54 1.54 0 0 1 10.67 3.66 L17.11 7.20 A1.54 1.54 0 0 1 18 8.56 L18 13.28 C18 16.47 17.37 17 13.64 17 L6.35 17 C2.62 17 2 16.47 2 13.28 L2 8.56 A1.54 1.54 0 0 1 2.89 7.20 Z"/><path d="M6 17 L6 11.96 A1.03 1.03 0 0 1 6.94 11 L13.05 11 A1.03 1.03 0 0 1 14 11.96 L14 17 M6 14 L14 14"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6 17 L6 11.96 A1.03 1.03 0 0 1 6.94 11 L13.05 11 A1.03 1.03 0 0 1 14 11.96 L14 18.54 M6 14 L14 14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.89 7.20 L9.32 3.66 A1.54 1.54 0 0 1 10.67 3.66 L17.11 7.20 A1.54 1.54 0 0 1 18 8.56 L18 13.28 C18 16.47 17.37 17 13.64 17 L6.35 17 C2.62 17 2 16.47 2 13.28 L2 8.56 A1.54 1.54 0 0 1 2.89 7.20 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.30 5.71 L7.36 2.88 A1.23 1.23 0 0 1 8.63 2.88 L13.69 5.71 A1.23 1.23 0 0 1 14.25 6.79 L14.25 10.65 C14.25 13.31 13.85 13.75 11.41 13.75 L4.58 13.75 C2.14 13.75 1.75 13.31 1.75 10.65 L1.75 6.79 A1.23 1.23 0 0 1 2.30 5.71 Z"/><path d="M4.25 13.75 L4.25 9.55 A0.82 0.82 0 0 1 5.13 8.75 L10.86 8.75 A0.82 0.82 0 0 1 11.75 9.55 L11.75 13.75 M4.25 11.25 L11.75 11.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.25 13.75 L4.25 9.55 A0.82 0.82 0 0 1 5.13 8.75 L10.86 8.75 A0.82 0.82 0 0 1 11.75 9.55 L11.75 14.98 M4.25 11.25 L11.75 11.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.30 5.71 L7.36 2.88 A1.23 1.23 0 0 1 8.63 2.88 L13.69 5.71 A1.23 1.23 0 0 1 14.25 6.79 L14.25 10.65 C14.25 13.31 13.85 13.75 11.41 13.75 L4.58 13.75 C2.14 13.75 1.75 13.31 1.75 10.65 L1.75 6.79 A1.23 1.23 0 0 1 2.30 5.71 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Warehouse (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WarehouseIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
