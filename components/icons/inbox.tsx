import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 3 L11.8 3 C17.12 3 18 3.88 18 9.2 L18 11.51 C18 16.17 17.12 17 11.8 17 L8.2 17 C2.88 17 2 16.17 2 11.51 L2 9.2 C2 3.88 2.88 3 8.2 3 Z"/><path d="M2 11 L5.04 11 A1.14 1.14 0 0 1 6.04 11.45 L6.81 12.54 A1.14 1.14 0 0 0 7.81 13 L12.18 13 A1.14 1.14 0 0 0 13.18 12.54 L13.95 11.45 A1.14 1.14 0 0 1 14.95 11 L18 11"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M-0.28 11 L5.04 11 A1.14 1.14 0 0 1 6.04 11.45 L6.81 12.54 A1.14 1.14 0 0 0 7.81 13 L12.18 13 A1.14 1.14 0 0 0 13.18 12.54 L13.95 11.45 A1.14 1.14 0 0 1 14.95 11 L20.28 11" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 3 L11.8 3 C17.12 3 18 3.88 18 9.2 L18 11.51 C18 16.17 17.12 17 11.8 17 L8.2 17 C2.88 17 2 16.17 2 11.51 L2 9.2 C2 3.88 2.88 3 8.2 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.59 2.25 L9.40 2.25 C13.56 2.25 14.25 2.91 14.25 6.9 L14.25 8.88 C14.25 13.13 13.56 13.75 9.40 13.75 L6.59 13.75 C2.43 13.75 1.75 13.13 1.75 8.88 L1.75 6.9 C1.75 2.91 2.43 2.25 6.59 2.25 Z"/><path d="M1.75 8.25 L4.12 8.25 A0.91 0.91 0 0 1 4.90 8.82 L5.51 10.17 A0.91 0.91 0 0 0 6.29 10.75 L9.70 10.75 A0.91 0.91 0 0 0 10.48 10.17 L11.09 8.82 A0.91 0.91 0 0 1 11.87 8.25 L14.25 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M-0.07 8.25 L4.12 8.25 A0.91 0.91 0 0 1 4.90 8.82 L5.51 10.17 A0.91 0.91 0 0 0 6.29 10.75 L9.70 10.75 A0.91 0.91 0 0 0 10.48 10.17 L11.09 8.82 A0.91 0.91 0 0 1 11.87 8.25 L16.07 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.59 2.25 L9.40 2.25 C13.56 2.25 14.25 2.91 14.25 6.9 L14.25 8.88 C14.25 13.13 13.56 13.75 9.40 13.75 L6.59 13.75 C2.43 13.75 1.75 13.13 1.75 8.88 L1.75 6.9 C1.75 2.91 2.43 2.25 6.59 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Inbox (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function InboxIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
