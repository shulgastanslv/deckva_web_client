import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.66 3 L15.33 3 A2.61 2.61 0 0 1 18 5.72 L18 15.35 A2.61 2.61 0 0 1 15.33 18 L4.66 18 A2.61 2.61 0 0 1 2 15.35 L2 5.72 A2.61 2.61 0 0 1 4.66 3 Z"/><path d="M2 9 L18 9 M10 3 L10 9 M5.73 11.38 L7.51 12.95 C7.84 13.24 7.84 13.75 7.51 14.05 L5.73 15.61 M14.26 11.38 L12.48 12.95 C12.15 13.24 12.15 13.75 12.48 14.05 L14.26 15.61"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M0.43 9 L19.56 9 M10 1.43 L10 9 M5.73 11.38 L7.51 12.95 C7.84 13.24 7.84 13.75 7.51 14.05 L5.73 15.61 M14.26 11.38 L12.48 12.95 C12.15 13.24 12.15 13.75 12.48 14.05 L14.26 15.61" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.66 3 L15.33 3 A2.61 2.61 0 0 1 18 5.72 L18 15.35 A2.61 2.61 0 0 1 15.33 18 L4.66 18 A2.61 2.61 0 0 1 2 15.35 L2 5.72 A2.61 2.61 0 0 1 4.66 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.91 2.25 L12.25 2.25 A2.09 2.09 0 0 1 14.25 4.29 L14.25 12.04 A2.09 2.09 0 0 1 12.25 14.25 L3.91 14.25 A2.09 2.09 0 0 1 1.75 12.04 L1.75 4.29 A2.09 2.09 0 0 1 3.91 2.25 Z"/><path d="M1.75 6.75 L14.25 6.75 M8.25 2.25 L8.25 6.75 M4.78 8.73 L6.22 10.04 C6.49 10.28 6.49 10.71 6.22 10.95 L4.78 12.26 M11.45 8.73 L10.11 10.04 C9.86 10.28 9.86 10.71 10.11 10.95 L11.45 12.26"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.49 6.75 L15.50 6.75 M8.25 0.99 L8.25 6.75 M4.78 8.73 L6.22 10.04 C6.49 10.28 6.49 10.71 6.22 10.95 L4.78 12.26 M11.45 8.73 L10.11 10.04 C9.86 10.28 9.86 10.71 10.11 10.95 L11.45 12.26" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.91 2.25 L12.25 2.25 A2.09 2.09 0 0 1 14.25 4.29 L14.25 12.04 A2.09 2.09 0 0 1 12.25 14.25 L3.91 14.25 A2.09 2.09 0 0 1 1.75 12.04 L1.75 4.29 A2.09 2.09 0 0 1 3.91 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Table cells merge (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TableCellsMergeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
