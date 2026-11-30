import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z"/><path d="M10 6.99 L10 13.00 M6.99 10 L13.00 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 6.99 L10 13.00 M6.99 10 L13.00 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.52 10.96 A6.34 6.34 0 1 1 5.53 13.97 L2.78 14.67 A0.74 0.74 0 0 1 1.82 13.71 Z"/><path d="M8.25 5.84 L8.25 10.65 M5.84 8.25 L10.65 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 5.84 L8.25 10.65 M5.84 8.25 L10.65 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.52 10.96 A6.34 6.34 0 1 1 5.53 13.97 L2.78 14.67 A0.74 0.74 0 0 1 1.82 13.71 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message circle plus (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageCirclePlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
