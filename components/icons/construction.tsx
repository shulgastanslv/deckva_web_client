import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.84 5 L16.15 5 A2.06 2.06 0 0 1 18 7 L18 10 A2.06 2.06 0 0 1 16.15 12 L3.84 12 A2.06 2.06 0 0 1 2 10 L2 7 A2.06 2.06 0 0 1 3.84 5 Z"/><path d="M5 12 L10 5 M10 12 L15 5"/><path d="M5 2.67 L5 5 M15 2.67 L15 5 M5 12 L5 17.16 M15 12 L15 17.16"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M4.16 13.44 L11 3.55 M9 13.44 L15.83 3.55" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.84 5 L16.15 5 A2.06 2.06 0 0 1 18 7 L18 10 A2.06 2.06 0 0 1 16.15 12 L3.84 12 A2.06 2.06 0 0 1 2 10 L2 7 A2.06 2.06 0 0 1 3.84 5 Z" fill="currentColor"/></g><path d="M5 2.67 L5 5 M15 2.67 L15 5 M5 12 L5 17.16 M15 12 L15 17.16"/>';
const o16 = '<path d="M3.28 4.25 L12.71 4.25 A1.65 1.65 0 0 1 14.25 5.82 L14.25 8.17 A1.65 1.65 0 0 1 12.71 9.75 L3.28 9.75 A1.65 1.65 0 0 1 1.75 8.17 L1.75 5.82 A1.65 1.65 0 0 1 3.28 4.25 Z"/><path d="M4.25 9.75 L8 4.25 M8 9.75 L11.75 4.25"/><path d="M4.25 2.39 L4.25 4.25 M11.75 2.39 L11.75 4.25 M4.25 9.75 L4.25 13.87 M11.75 9.75 L11.75 13.87"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M3.55 10.90 L8.75 3.09 M7.25 10.90 L12.44 3.09" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.28 4.25 L12.71 4.25 A1.65 1.65 0 0 1 14.25 5.82 L14.25 8.17 A1.65 1.65 0 0 1 12.71 9.75 L3.28 9.75 A1.65 1.65 0 0 1 1.75 8.17 L1.75 5.82 A1.65 1.65 0 0 1 3.28 4.25 Z" fill="currentColor"/></g><path d="M4.25 2.39 L4.25 4.25 M11.75 2.39 L11.75 4.25 M4.25 9.75 L4.25 13.87 M11.75 9.75 L11.75 13.87"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Construction (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ConstructionIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
