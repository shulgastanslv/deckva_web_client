import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z"/><path d="M10 13.28 C6.88 11.42 6.22 9.56 7.04 8.14 C7.75 6.99 9.18 7.15 10 8.30 C10.82 7.15 12.24 6.99 12.95 8.14 C13.77 9.56 13.11 11.42 10 13.28 Z"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 13.28 C6.88 11.42 6.22 9.56 7.04 8.14 C7.75 6.99 9.18 7.15 10 8.30 C10.82 7.15 12.24 6.99 12.95 8.14 C13.77 9.56 13.11 11.42 10 13.28 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z"/><path d="M8 10.62 C5.50 9.13 4.98 7.65 5.63 6.51 C6.20 5.59 7.34 5.72 8 6.64 C8.65 5.72 9.79 5.59 10.36 6.51 C11.01 7.65 10.49 9.13 8 10.62 Z"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8 10.62 C5.50 9.13 4.98 7.65 5.63 6.51 C6.20 5.59 7.34 5.72 8 6.64 C8.65 5.72 9.79 5.59 10.36 6.51 C11.01 7.65 10.49 9.13 8 10.62 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message circle heart (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageCircleHeartIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
