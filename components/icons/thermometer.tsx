import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8 11.13 L8 4.49 A2.09 2.09 0 0 1 12 4.49 L12 11.13 A3.93 3.93 0 1 1 8 11.13 Z"/><circle cx="10" cy="14.45" r="1.57" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 14.45 L10 7.11" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8 11.13 L8 4.49 A2.09 2.09 0 0 1 12 4.49 L12 11.13 A3.93 3.93 0 1 1 8 11.13 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.25 8.90 L6.25 3.59 A1.67 1.67 0 0 1 9.75 3.59 L9.75 8.90 A3.14 3.14 0 1 1 6.25 8.90 Z"/><circle cx="8" cy="11.56" r="1.25" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 11.56 L8.25 5.69" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.25 8.90 L6.25 3.59 A1.67 1.67 0 0 1 9.75 3.59 L9.75 8.90 A3.14 3.14 0 1 1 6.25 8.90 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Thermometer (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ThermometerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
