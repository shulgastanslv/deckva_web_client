import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10.96 6 L13.04 6 C17.29 6 18 6.70 18 10.96 L18 13.04 C18 17.29 17.29 18 13.04 18 L10.96 18 C6.70 18 6 17.29 6 13.04 L6 10.96 C6 6.70 6.70 6 10.96 6 Z"/><path d="M2 13.73 L2 5.69 A3.31 3.31 0 0 1 5.69 2 L13.73 2"/><path d="M8.93 15.06 L11.86 12.13 L15.06 15.33"/><circle cx="9.46" cy="9.46" r="1.26" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.93 15.06 L11.86 12.13 L15.06 15.33" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="9.46" cy="9.46" r="1.26" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M10.96 6 L13.04 6 C17.29 6 18 6.70 18 10.96 L18 13.04 C18 17.29 17.29 18 13.04 18 L10.96 18 C6.70 18 6 17.29 6 13.04 L6 10.96 C6 6.70 6.70 6 10.96 6 Z" fill="currentColor"/></g><path d="M2 13.73 L2 5.69 A3.31 3.31 0 0 1 5.69 2 L13.73 2"/>';
const o16 = '<path d="M8.38 4.25 L10.11 4.25 C13.66 4.25 14.25 4.83 14.25 8.38 L14.25 10.11 C14.25 13.66 13.66 14.25 10.11 14.25 L8.38 14.25 C4.83 14.25 4.25 13.66 4.25 10.11 L4.25 8.38 C4.25 4.83 4.83 4.25 8.38 4.25 Z"/><path d="M1.75 10.69 L1.75 4.05 A2.64 2.64 0 0 1 4.05 1.75 L10.69 1.75"/><path d="M6.69 11.80 L9.13 9.36 L11.80 12.02"/><circle cx="7.13" cy="7.13" r="1.01" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.69 11.80 L9.13 9.36 L11.80 12.02" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="7.13" cy="7.13" r="1.01" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M8.38 4.25 L10.11 4.25 C13.66 4.25 14.25 4.83 14.25 8.38 L14.25 10.11 C14.25 13.66 13.66 14.25 10.11 14.25 L8.38 14.25 C4.83 14.25 4.25 13.66 4.25 10.11 L4.25 8.38 C4.25 4.83 4.83 4.25 8.38 4.25 Z" fill="currentColor"/></g><path d="M1.75 10.69 L1.75 4.05 A2.64 2.64 0 0 1 4.05 1.75 L10.69 1.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Images (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ImagesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
