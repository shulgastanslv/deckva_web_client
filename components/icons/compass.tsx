import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M12.38 8.48 L11.30 11.01 A0.55 0.55 0 0 1 11.01 11.30 L8.48 12.38 A0.66 0.66 0 0 1 7.61 11.51 L8.69 8.98 A0.55 0.55 0 0 1 8.98 8.69 L11.51 7.61 A0.66 0.66 0 0 1 12.38 8.48 Z"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M12.38 8.48 L11.30 11.01 A0.55 0.55 0 0 1 11.01 11.30 L8.48 12.38 A0.66 0.66 0 0 1 7.61 11.51 L8.69 8.98 A0.55 0.55 0 0 1 8.98 8.69 L11.51 7.61 A0.66 0.66 0 0 1 12.38 8.48 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M12.38 8.48 L11.30 11.01 A0.55 0.55 0 0 1 11.01 11.30 L8.48 12.38 A0.66 0.66 0 0 1 7.61 11.51 L8.69 8.98 A0.55 0.55 0 0 1 8.98 8.69 L11.51 7.61 A0.66 0.66 0 0 1 12.38 8.48 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M9.90 6.79 L9.04 8.80 A0.44 0.44 0 0 1 8.80 9.04 L6.79 9.90 A0.53 0.53 0 0 1 6.09 9.21 L6.95 7.19 A0.44 0.44 0 0 1 7.19 6.95 L9.21 6.09 A0.53 0.53 0 0 1 9.90 6.79 Z"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M9.90 6.79 L9.04 8.80 A0.44 0.44 0 0 1 8.80 9.04 L6.79 9.90 A0.53 0.53 0 0 1 6.09 9.21 L6.95 7.19 A0.44 0.44 0 0 1 7.19 6.95 L9.21 6.09 A0.53 0.53 0 0 1 9.90 6.79 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M9.90 6.79 L9.04 8.80 A0.44 0.44 0 0 1 8.80 9.04 L6.79 9.90 A0.53 0.53 0 0 1 6.09 9.21 L6.95 7.19 A0.44 0.44 0 0 1 7.19 6.95 L9.21 6.09 A0.53 0.53 0 0 1 9.90 6.79 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Compass (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CompassIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
