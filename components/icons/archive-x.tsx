import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.5 3 L15.5 3 A2.13 2.13 0 0 1 17.6 5 L17.6 5 A2.13 2.13 0 0 1 15.5 7 L4.5 7 A2.13 2.13 0 0 1 2.4 5 L2.4 5 A2.13 2.13 0 0 1 4.5 3 Z"/><path d="M4 7 L4 13.84 A3.2 3.2 0 0 0 7 17 L13 17 A3.2 3.2 0 0 0 16 13.84 L16 7"/><path d="M8.25 10.15 L11.75 13.84 M11.75 10.15 L8.25 13.84"/>';
const s20 = '<path d="M4.5 3 L15.5 3 A2.13 2.13 0 0 1 17.6 5 L17.6 5 A2.13 2.13 0 0 1 15.5 7 L4.5 7 A2.13 2.13 0 0 1 2.4 5 L2.4 5 A2.13 2.13 0 0 1 4.5 3 Z" fill="currentColor"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.25 10.15 L11.75 13.84 M11.75 10.15 L8.25 13.84" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4 7 L4 13.84 A3.2 3.2 0 0 0 7 17 L13 17 A3.2 3.2 0 0 0 16 13.84 L16 7 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.18 2.25 L12.81 2.25 A1.70 1.70 0 0 1 14.53 4 L14.53 4 A1.70 1.70 0 0 1 12.81 5.75 L3.18 5.75 A1.70 1.70 0 0 1 1.47 4 L1.47 4 A1.70 1.70 0 0 1 3.18 2.25 Z"/><path d="M2.75 5.75 L2.75 11.22 A2.56 2.56 0 0 0 5.37 13.75 L10.62 13.75 A2.56 2.56 0 0 0 13.25 11.22 L13.25 5.75"/><path d="M6.46 8.27 L9.53 11.22 M9.53 8.27 L6.46 11.22"/>';
const s16 = '<path d="M3.18 2.25 L12.81 2.25 A1.70 1.70 0 0 1 14.53 4 L14.53 4 A1.70 1.70 0 0 1 12.81 5.75 L3.18 5.75 A1.70 1.70 0 0 1 1.47 4 L1.47 4 A1.70 1.70 0 0 1 3.18 2.25 Z" fill="currentColor"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.46 8.27 L9.53 11.22 M9.53 8.27 L6.46 11.22" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.75 5.75 L2.75 11.22 A2.56 2.56 0 0 0 5.37 13.75 L10.62 13.75 A2.56 2.56 0 0 0 13.25 11.22 L13.25 5.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Archive x (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArchiveXIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
