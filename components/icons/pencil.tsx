import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.42 15.92 L2.92 13.17 A1.14 1.14 0 0 1 3.23 12.57 L11.32 4.48 A2.73 2.73 0 0 1 15.19 4.48 L15.51 4.80 A2.73 2.73 0 0 1 15.51 8.67 L7.42 16.76 A1.14 1.14 0 0 1 6.82 17.07 L4.08 17.57 A1.42 1.42 0 0 1 2.42 15.92 Z"/><path d="M11.85 6.37 L13.62 8.14"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M11.85 6.37 L13.62 8.14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.42 15.92 L2.92 13.17 A1.14 1.14 0 0 1 3.23 12.57 L11.32 4.48 A2.73 2.73 0 0 1 15.19 4.48 L15.51 4.80 A2.73 2.73 0 0 1 15.51 8.67 L7.42 16.76 A1.14 1.14 0 0 1 6.82 17.07 L4.08 17.57 A1.42 1.42 0 0 1 2.42 15.92 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.93 12.73 L2.33 10.54 A0.91 0.91 0 0 1 2.58 10.05 L9.06 3.58 A2.18 2.18 0 0 1 12.15 3.58 L12.41 3.84 A2.18 2.18 0 0 1 12.41 6.93 L5.94 13.41 A0.91 0.91 0 0 1 5.46 13.66 L3.26 14.06 A1.14 1.14 0 0 1 1.93 12.73 Z"/><path d="M9.48 5.10 L10.89 6.51"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M9.48 5.10 L10.89 6.51" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.93 12.73 L2.33 10.54 A0.91 0.91 0 0 1 2.58 10.05 L9.06 3.58 A2.18 2.18 0 0 1 12.15 3.58 L12.41 3.84 A2.18 2.18 0 0 1 12.41 6.93 L5.94 13.41 A0.91 0.91 0 0 1 5.46 13.66 L3.26 14.06 A1.14 1.14 0 0 1 1.93 12.73 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Pencil (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PencilIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
