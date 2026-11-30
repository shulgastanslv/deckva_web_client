import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.8 2 L13.2 2 C17.34 2 18 2.79 18 7.58 L18 12.42 C18 17.20 17.34 18 13.2 18 L6.8 18 C2.66 18 2 17.20 2 12.42 L2 7.58 C2 2.79 2.66 2 6.8 2 Z"/><path d="M6 2 L6 18 M14 2 L14 18 M2 8 L6 8 M2 12 L6 12 M14 8 L18 8 M14 12 L18 12"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6 0.06 L6 19.93 M14 0.06 L14 19.93 M0.06 8 L6 8 M0.06 12 L6 12 M14 8 L19.93 8 M14 12 L19.93 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.8 2 L13.2 2 C17.34 2 18 2.79 18 7.58 L18 12.42 C18 17.20 17.34 18 13.2 18 L6.8 18 C2.66 18 2 17.20 2 12.42 L2 7.58 C2 2.79 2.66 2 6.8 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.8 1.75 L10.2 1.75 C13.67 1.75 14.25 2.34 14.25 5.93 L14.25 10.06 C14.25 13.65 13.67 14.25 10.2 14.25 L5.8 14.25 C2.32 14.25 1.75 13.65 1.75 10.06 L1.75 5.93 C1.75 2.34 2.32 1.75 5.8 1.75 Z"/><path d="M5.25 1.75 L5.25 14.25 M10.75 1.75 L10.75 14.25 M1.75 6.25 L5.25 6.25 M1.75 9.75 L5.25 9.75 M10.75 6.25 L14.25 6.25 M10.75 9.75 L14.25 9.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.25 0.20 L5.25 15.79 M10.75 0.20 L10.75 15.79 M0.20 6.25 L5.25 6.25 M0.20 9.75 L5.25 9.75 M10.75 6.25 L15.79 6.25 M10.75 9.75 L15.79 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.8 1.75 L10.2 1.75 C13.67 1.75 14.25 2.34 14.25 5.93 L14.25 10.06 C14.25 13.65 13.67 14.25 10.2 14.25 L5.8 14.25 C2.32 14.25 1.75 13.65 1.75 10.06 L1.75 5.93 C1.75 2.34 2.32 1.75 5.8 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Film (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FilmIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
