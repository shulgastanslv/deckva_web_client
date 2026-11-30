import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.65 3 L13.35 3 C17.34 3 18 3.66 18 7.65 L18 12.35 C18 16.34 17.34 17 13.35 17 L6.65 17 C2.66 17 2 16.34 2 12.35 L2 7.65 C2 3.66 2.66 3 6.65 3 Z"/><path d="M2 8 L18 8"/><circle cx="5.25" cy="5.5" r="0.85" fill="currentColor" stroke="none"/><circle cx="7.75" cy="5.5" r="0.85" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M1 8 L19 8" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="5.25" cy="5.5" r="0.85" fill="#000"/><circle cx="7.75" cy="5.5" r="0.85" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M6.65 3 L13.35 3 C17.34 3 18 3.66 18 7.65 L18 12.35 C18 16.34 17.34 17 13.35 17 L6.65 17 C2.66 17 2 16.34 2 12.35 L2 7.65 C2 3.66 2.66 3 6.65 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.38 2.25 L10.61 2.25 C13.73 2.25 14.25 2.77 14.25 5.97 L14.25 9.87 C14.25 13.2 13.73 13.75 10.61 13.75 L5.38 13.75 C2.26 13.75 1.75 13.2 1.75 9.87 L1.75 5.97 C1.75 2.77 2.26 2.25 5.38 2.25 Z"/><path d="M1.75 6.25 L14.25 6.25"/><circle cx="4.28" cy="4.25" r="1" fill="currentColor" stroke="none"/><circle cx="6.24" cy="4.25" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.95 6.25 L15.05 6.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="4.28" cy="4.25" r="1" fill="#000"/><circle cx="6.24" cy="4.25" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M5.38 2.25 L10.61 2.25 C13.73 2.25 14.25 2.77 14.25 5.97 L14.25 9.87 C14.25 13.2 13.73 13.75 10.61 13.75 L5.38 13.75 C2.26 13.75 1.75 13.2 1.75 9.87 L1.75 5.97 C1.75 2.77 2.26 2.25 5.38 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** App window (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AppWindowIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
