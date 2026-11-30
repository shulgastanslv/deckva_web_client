import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.31 2 L12.97 2 C17.28 2 18 2.83 18 7.87 L18 12.97 C18 17.28 17.28 18 12.97 18 L7.31 18 C2.75 18 2 17.28 2 12.97 L2 7.87 C2 2.83 2.75 2 7.31 2 Z"/><path d="M2 8 L18 8 M2 13 L18 13 M8 8 L8 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M0.06 8 L19.93 8 M0.06 13 L19.93 13 M8 8 L8 19.65" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.31 2 L12.97 2 C17.28 2 18 2.83 18 7.87 L18 12.97 C18 17.28 17.28 18 12.97 18 L7.31 18 C2.75 18 2 17.28 2 12.97 L2 7.87 C2 2.83 2.75 2 7.31 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.73 1.75 L10.22 1.75 C13.67 1.75 14.25 2.37 14.25 6.15 L14.25 10.22 C14.25 13.67 13.67 14.25 10.22 14.25 L5.73 14.25 C2.31 14.25 1.75 13.67 1.75 10.22 L1.75 6.15 C1.75 2.37 2.31 1.75 5.73 1.75 Z"/><path d="M1.75 6.25 L14.25 6.25 M1.75 10.25 L14.25 10.25 M6.25 6.25 L6.25 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.20 6.25 L15.79 6.25 M0.20 10.25 L15.79 10.25 M6.25 6.25 L6.25 15.57" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.73 1.75 L10.22 1.75 C13.67 1.75 14.25 2.37 14.25 6.15 L14.25 10.22 C14.25 13.67 13.67 14.25 10.22 14.25 L5.73 14.25 C2.31 14.25 1.75 13.67 1.75 10.22 L1.75 6.15 C1.75 2.37 2.31 1.75 5.73 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Table (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TableIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
