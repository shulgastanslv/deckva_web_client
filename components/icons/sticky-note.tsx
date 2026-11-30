import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.53 2 L13.13 2 C17.30 2 18 2.78 18 7.5 L18 12.38 A1.42 1.42 0 0 1 17.61 13.38 L13.38 17.61 A1.42 1.42 0 0 1 12.38 18 L7.5 18 C2.78 18 2 17.30 2 13.13 L2 7.53 C2 2.78 2.78 2 7.53 2 Z"/><path d="M17.47 13 L15.10 13 A2.28 2.28 0 0 0 13 15.10 L13 17.47"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M17.47 13 L15.10 13 A2.28 2.28 0 0 0 13 15.10 L13 17.47" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.53 2 L13.13 2 C17.30 2 18 2.78 18 7.5 L18 12.38 A1.42 1.42 0 0 1 17.61 13.38 L13.38 17.61 A1.42 1.42 0 0 1 12.38 18 L7.5 18 C2.78 18 2 17.30 2 13.13 L2 7.53 C2 2.78 2.78 2 7.53 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.02 1.75 L10.35 1.75 C13.69 1.75 14.25 2.35 14.25 6 L14.25 9.77 A1.14 1.14 0 0 1 13.94 10.55 L10.55 13.94 A1.14 1.14 0 0 1 9.77 14.25 L6 14.25 C2.35 14.25 1.75 13.69 1.75 10.35 L1.75 6.02 C1.75 2.35 2.35 1.75 6.02 1.75 Z"/><path d="M13.82 10.25 L11.93 10.25 A1.82 1.82 0 0 0 10.25 11.93 L10.25 13.82"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M13.82 10.25 L11.93 10.25 A1.82 1.82 0 0 0 10.25 11.93 L10.25 13.82" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.02 1.75 L10.35 1.75 C13.69 1.75 14.25 2.35 14.25 6 L14.25 9.77 A1.14 1.14 0 0 1 13.94 10.55 L10.55 13.94 A1.14 1.14 0 0 1 9.77 14.25 L6 14.25 C2.35 14.25 1.75 13.69 1.75 10.35 L1.75 6.02 C1.75 2.35 2.35 1.75 6.02 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Sticky note (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function StickyNoteIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
