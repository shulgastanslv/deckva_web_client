import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 3 L15 3 A3.2 3.2 0 0 1 18 6.07 L18 14.17 A3.2 3.2 0 0 1 15 17 L5 17 A3.2 3.2 0 0 1 2 14.17 L2 6.07 A3.2 3.2 0 0 1 5 3 Z"/><path d="M5 17 L5 14.41 A1.6 1.6 0 0 1 6.66 13 L13.33 13 A1.6 1.6 0 0 1 15 14.41 L15 17"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.5 16.2 L5.5 14.41 A1.6 1.6 0 0 1 7.17 13 L13.32 13 A1.6 1.6 0 0 1 15 14.41 L15 16.2 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M5 3 L15.5 3 A3.2 3.2 0 0 1 18 6.07 L18 14.17 A3.2 3.2 0 0 1 15.5 17 L5 17 A3.2 3.2 0 0 1 2 14.17 L2 6.07 A3.2 3.2 0 0 1 5 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.25 2.25 L11.75 2.25 A2.56 2.56 0 0 1 14.25 4.71 L14.25 11.27 A2.56 2.56 0 0 1 11.75 13.75 L4.25 13.75 A2.56 2.56 0 0 1 1.75 11.27 L1.75 4.71 A2.56 2.56 0 0 1 4.25 2.25 Z"/><path d="M4.25 13.75 L4.25 11.48 A1.28 1.28 0 0 1 5.5 10.25 L10.5 10.25 A1.28 1.28 0 0 1 11.75 11.48 L11.75 13.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.75 13.05 L4.75 11.48 A1.28 1.28 0 0 1 5.98 10.25 L10.51 10.25 A1.28 1.28 0 0 1 11.75 11.48 L11.75 13.05 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M4.25 2.25 L12.25 2.25 A2.56 2.56 0 0 1 14.25 4.71 L14.25 11.27 A2.56 2.56 0 0 1 12.25 13.75 L4.25 13.75 A2.56 2.56 0 0 1 1.75 11.27 L1.75 4.71 A2.56 2.56 0 0 1 4.25 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Dock (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DockIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
