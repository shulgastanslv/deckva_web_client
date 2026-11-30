import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10.38 A8 8 0 1 0 18 10.38 A8 8 0 1 0 2 10.38 Z"/><path d="M10 5.06 L10 14.82 M12.75 7 L9.03 7 A1.79 1.79 0 0 0 9.03 11 L10.96 11 A1.79 1.79 0 0 1 10.96 14 L7.24 14"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 5.06 L10 14.82 M12.75 7 L9.03 7 A1.79 1.79 0 0 0 9.03 11 L10.96 11 A1.79 1.79 0 0 1 10.96 14 L7.24 14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10.38 A8 8 0 1 0 18 10.38 A8 8 0 1 0 2 10.38 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.85 7.86 A6.4 6.4 0 1 0 14.65 7.86 A6.4 6.4 0 1 0 1.85 7.86 Z"/><path d="M8.25 4.20 L8.25 11.91 M10.45 5.75 L7.47 5.75 A1.43 1.43 0 0 0 7.47 8.25 L9.02 8.25 A1.43 1.43 0 0 1 9.02 11.25 L6.04 11.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 4.20 L8.25 11.91 M10.45 5.75 L7.47 5.75 A1.43 1.43 0 0 0 7.47 8.25 L9.02 8.25 A1.43 1.43 0 0 1 9.02 11.25 L6.04 11.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.85 7.86 A6.4 6.4 0 1 0 14.65 7.86 A6.4 6.4 0 1 0 1.85 7.86 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle dollar sign (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleDollarSignIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
