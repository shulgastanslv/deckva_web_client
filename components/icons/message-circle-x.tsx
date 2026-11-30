import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z"/><path d="M7.54 7.54 L12.46 12.46 M12.46 7.54 L7.54 12.46"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.54 7.54 L12.46 12.46 M12.46 7.54 L7.54 12.46" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z"/><path d="M6.03 6.03 L9.96 9.96 M9.96 6.03 L6.03 9.96"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.03 6.03 L9.96 9.96 M9.96 6.03 L6.03 9.96" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message circle x (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageCircleXIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
