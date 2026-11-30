import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z"/><path d="M6.28 10.28 L7.63 11.63 C8.24 12.24 9.23 12.24 9.84 11.63 L13.71 7.71"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.28 10.28 L7.63 11.63 C8.24 12.24 9.23 12.24 9.84 11.63 L13.71 7.71" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.28 1.75 L9.21 1.75 C13.53 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.53 14.25 9.21 14.25 L6.28 14.25 C1.96 14.25 1.25 13.56 1.25 9.40 L1.25 6.59 C1.25 2.43 1.96 1.75 6.28 1.75 Z"/><path d="M4.73 8.22 L5.83 9.27 C6.32 9.75 7.13 9.75 7.62 9.27 L10.76 6.21"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.73 8.22 L5.83 9.27 C6.32 9.75 7.13 9.75 7.62 9.27 L10.76 6.21" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.28 1.75 L9.21 1.75 C13.53 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.53 14.25 9.21 14.25 L6.28 14.25 C1.96 14.25 1.25 13.56 1.25 9.40 L1.25 6.59 C1.25 2.43 1.96 1.75 6.28 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square check (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
