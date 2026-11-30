import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.84 10 A8.16 8.16 0 1 0 18.16 10 A8.16 8.16 0 1 0 1.84 10 Z"/><circle cx="10" cy="7.46" r="2.53"/><path d="M4.65 16.16 C5.21 13.93 7.18 13.09 10 13.09 C12.81 13.09 14.78 13.93 15.34 16.16"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.46 7.46 A2.53 2.53 0 1 0 12.53 7.46 A2.53 2.53 0 1 0 7.46 7.46 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M3.81 17.31 C4.82 13.93 7.18 13.09 10 13.09 C12.81 13.09 15.17 13.93 16.19 17.31" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.84 10 A8.16 8.16 0 1 0 18.16 10 A8.16 8.16 0 1 0 1.84 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.47 8 A6.52 6.52 0 1 0 14.52 8 A6.52 6.52 0 1 0 1.47 8 Z"/><circle cx="8" cy="5.97" r="2.02"/><path d="M3.72 12.93 C4.17 11.15 5.74 10.47 8 10.47 C10.25 10.47 11.82 11.15 12.27 12.93"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.97 5.97 A2.02 2.02 0 1 0 10.02 5.97 A2.02 2.02 0 1 0 5.97 5.97 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M3.04 13.85 C3.85 11.15 5.74 10.47 8 10.47 C10.25 10.47 12.14 11.15 12.95 13.85" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.47 8 A6.52 6.52 0 1 0 14.52 8 A6.52 6.52 0 1 0 1.47 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle user (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleUserIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
