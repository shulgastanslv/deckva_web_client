import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.20 4 L12.79 4 C17.26 4 18 4.65 18 8.58 L18 10.79 C18 15.34 17.26 16 12.79 16 L7.20 16 C2.73 16 2 15.34 2 10.79 L2 8.58 C2 4.65 2.73 4 7.20 4 Z"/><path d="M5.61 9 L9.74 9 M13.09 9 L14.38 9 M5.61 13 L6.90 13 M10.25 13 L14.38 13"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.61 9 L9.74 9 M13.09 9 L14.38 9 M5.61 13 L6.90 13 M10.25 13 L14.38 13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.20 4 L12.79 4 C17.26 4 18 4.65 18 8.58 L18 10.79 C18 15.34 17.26 16 12.79 16 L7.20 16 C2.73 16 2 15.34 2 10.79 L2 8.58 C2 4.65 2.73 4 7.20 4 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.81 3.25 L10.18 3.25 C13.67 3.25 14.25 3.83 14.25 7.37 L14.25 8.87 C14.25 12.2 13.67 12.75 10.18 12.75 L5.81 12.75 C2.32 12.75 1.75 12.2 1.75 8.87 L1.75 7.37 C1.75 3.83 2.32 3.25 5.81 3.25 Z"/><path d="M4.57 7.75 L7.79 7.75 M10.41 7.75 L11.42 7.75 M4.57 10.25 L5.58 10.25 M8.20 10.25 L11.42 10.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.57 7.75 L7.79 7.75 M10.41 7.75 L11.42 7.75 M4.57 10.25 L5.58 10.25 M8.20 10.25 L11.42 10.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.81 3.25 L10.18 3.25 C13.67 3.25 14.25 3.83 14.25 7.37 L14.25 8.87 C14.25 12.2 13.67 12.75 10.18 12.75 L5.81 12.75 C2.32 12.75 1.75 12.2 1.75 8.87 L1.75 7.37 C1.75 3.83 2.32 3.25 5.81 3.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Captions (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CaptionsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
