import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 17 L5 4.96 A2.06 2.06 0 0 1 7.10 3 L12.89 3 A2.06 2.06 0 0 1 15 4.96 L15 17"/><path d="M1.90 17 L18.09 17"/><circle cx="12.10" cy="10.36" r="1.08" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="12.10" cy="10.36" r="1.08" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M5 17 L5 4.96 A2.06 2.06 0 0 1 7.10 3 L12.89 3 A2.06 2.06 0 0 1 15 4.96 L15 17 Z" fill="currentColor"/></g><path d="M1.90 17 L18.09 17"/>';
const o16 = '<path d="M4.25 13.75 L4.25 3.86 A1.65 1.65 0 0 1 5.82 2.25 L10.17 2.25 A1.65 1.65 0 0 1 11.75 3.86 L11.75 13.75"/><path d="M1.77 13.75 L14.22 13.75"/><circle cx="9.57" cy="8.30" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="9.57" cy="8.30" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M4.25 13.75 L4.25 3.86 A1.65 1.65 0 0 1 5.82 2.25 L10.17 2.25 A1.65 1.65 0 0 1 11.75 3.86 L11.75 13.75 Z" fill="currentColor"/></g><path d="M1.77 13.75 L14.22 13.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Door closed (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DoorClosedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
