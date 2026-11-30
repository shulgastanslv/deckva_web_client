import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.54 16.45 C2.98 8.03 9.15 2.14 17.57 2.42 C17.86 10.84 11.96 17.01 3.54 16.45 Z"/><path d="M1.86 18.14 L11.12 8.87"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M3.54 16.45 L11.12 8.87" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.54 16.45 C2.98 8.03 9.15 2.14 17.57 2.42 C17.86 10.84 11.96 17.01 3.54 16.45 Z" fill="currentColor"/></g><path d="M1.86 18.14 L3.54 16.45"/>';
const o16 = '<path d="M2.83 13.16 C2.38 6.42 7.32 1.71 14.06 1.93 C14.28 8.67 9.57 13.61 2.83 13.16 Z"/><path d="M1.48 14.51 L8.89 7.10"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M2.83 13.16 L8.89 7.10" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.83 13.16 C2.38 6.42 7.32 1.71 14.06 1.93 C14.28 8.67 9.57 13.61 2.83 13.16 Z" fill="currentColor"/></g><path d="M1.48 14.51 L2.83 13.16"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Leaf (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LeafIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
