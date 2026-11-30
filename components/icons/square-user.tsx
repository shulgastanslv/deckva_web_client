import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z"/><circle cx="10" cy="7.42" r="2.56"/><path d="M4.57 18 C4.85 14.85 6.85 13.42 10 13.42 C13.14 13.42 15.14 14.85 15.42 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.42 7.42 A2.56 2.56 0 1 0 12.57 7.42 A2.56 2.56 0 1 0 7.42 7.42 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M4.57 19.42 C4.85 14.85 6.85 13.42 10 13.42 C13.14 13.42 15.14 14.85 15.42 19.42" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.43 1.75 6.59 1.75 Z"/><circle cx="8" cy="5.99" r="2.05"/><path d="M3.75 14.25 C3.98 11.79 5.54 10.67 8 10.67 C10.45 10.67 12.01 11.79 12.24 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.99 5.99 A2.05 2.05 0 1 0 10.00 5.99 A2.05 2.05 0 1 0 5.99 5.99 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M3.75 15.39 C3.98 11.79 5.54 10.67 8 10.67 C10.45 10.67 12.01 11.79 12.24 15.39" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.43 1.75 6.59 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square user (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareUserIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
