import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z"/><path d="M8.08 7.81 L6.88 9.01 C6.34 9.55 6.34 10.44 6.88 10.98 L8.08 12.18 M11.91 7.81 L13.11 9.01 C13.66 9.55 13.66 10.44 13.11 10.98 L11.91 12.18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.08 7.81 L6.88 9.01 C6.34 9.55 6.34 10.44 6.88 10.98 L8.08 12.18 M11.91 7.81 L13.11 9.01 C13.66 9.55 13.66 10.44 13.11 10.98 L11.91 12.18" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z"/><path d="M6.46 6.25 L5.50 7.21 C5.07 7.64 5.07 8.35 5.50 8.78 L6.46 9.74 M9.53 6.25 L10.49 7.21 C10.92 7.64 10.92 8.35 10.49 8.78 L9.53 9.74"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.46 6.25 L5.50 7.21 C5.07 7.64 5.07 8.35 5.50 8.78 L6.46 9.74 M9.53 6.25 L10.49 7.21 C10.92 7.64 10.92 8.35 10.49 8.78 L9.53 9.74" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message circle code (AI). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageCircleCodeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
