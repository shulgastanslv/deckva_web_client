import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M12.86 10 L8.34 17.34 M11.43 12 L2.39 12 M8.56 12 L4.04 5.14 M7.13 10 L11.65 2.65 M8.56 8 L17.60 8 M11.43 8 L15.95 14.85"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M12.86 10 L8.34 17.34 M11.43 12 L2.39 12 M8.56 12 L4.04 5.14 M7.13 10 L11.65 2.65 M8.56 8 L17.60 8 M11.43 8 L15.95 14.85" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M10.29 8 L6.67 14.02 M9.14 9.75 L1.91 9.75 M6.85 9.75 L3.23 3.96 M5.70 8 L9.32 1.97 M6.85 6.25 L14.08 6.25 M9.14 6.25 L12.76 12.03"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M10.29 8 L6.67 14.02 M9.14 9.75 L1.91 9.75 M6.85 9.75 L3.23 3.96 M5.70 8 L9.32 1.97 M6.85 6.25 L14.08 6.25 M9.14 6.25 L12.76 12.03" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Aperture (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ApertureIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
