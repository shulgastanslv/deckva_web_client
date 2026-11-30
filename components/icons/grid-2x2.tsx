import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.2 2 L14.8 2 A3.2 3.2 0 0 1 18 5.2 L18 14.8 A3.2 3.2 0 0 1 14.8 18 L5.2 18 A3.2 3.2 0 0 1 2 14.8 L2 5.2 A3.2 3.2 0 0 1 5.2 2 Z"/><path d="M10 2 L10 18 M2 10 L18 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 0.4 L10 19.6 M0.4 10 L19.6 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.2 2 L14.8 2 A3.2 3.2 0 0 1 18 5.2 L18 14.8 A3.2 3.2 0 0 1 14.8 18 L5.2 18 A3.2 3.2 0 0 1 2 14.8 L2 5.2 A3.2 3.2 0 0 1 5.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.35 1.75 L11.85 1.75 A2.56 2.56 0 0 1 14.25 4.35 L14.25 11.85 A2.56 2.56 0 0 1 11.85 14.25 L4.35 14.25 A2.56 2.56 0 0 1 1.75 11.85 L1.75 4.35 A2.56 2.56 0 0 1 4.35 1.75 Z"/><path d="M8.25 1.75 L8.25 14.25 M1.75 8.25 L14.25 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 0.47 L8.25 15.53 M0.47 8.25 L15.53 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.35 1.75 L11.85 1.75 A2.56 2.56 0 0 1 14.25 4.35 L14.25 11.85 A2.56 2.56 0 0 1 11.85 14.25 L4.35 14.25 A2.56 2.56 0 0 1 1.75 11.85 L1.75 4.35 A2.56 2.56 0 0 1 4.35 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Grid 2x2 (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function Grid2x2Icon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
