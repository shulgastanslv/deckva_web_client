import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><circle cx="10" cy="10" r="3.03"/><path d="M7.85 7.85 L4.34 4.34 M12.14 7.85 L15.65 4.34 M7.85 12.14 L4.34 15.65 M12.14 12.14 L15.65 15.65"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.96 10 A3.03 3.03 0 1 0 13.03 10 A3.03 3.03 0 1 0 6.96 10 Z" fill="#000" stroke="none"/><path d="M7.85 7.85 L2.27 2.27 M12.14 7.85 L17.72 2.27 M7.85 12.14 L2.27 17.72 M12.14 12.14 L17.72 17.72" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><circle cx="8" cy="8" r="2.42"/><path d="M6.28 6.28 L3.47 3.47 M9.71 6.28 L12.52 3.47 M6.28 9.71 L3.47 12.52 M9.71 9.71 L12.52 12.52"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.57 8 A2.42 2.42 0 1 0 10.42 8 A2.42 2.42 0 1 0 5.57 8 Z" fill="#000" stroke="none"/><path d="M6.28 6.28 L1.82 1.82 M9.71 6.28 L14.17 1.82 M6.28 9.71 L1.82 14.17 M9.71 9.71 L14.17 14.17" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Life buoy (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LifeBuoyIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
