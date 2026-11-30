import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.63 7.57 L6.82 4.91 C9.54 2.64 10.45 2.64 13.17 4.91 L16.36 7.57 C17.76 8.74 18 9.23 18 11.06 L18 13.33 C18 16.49 17.37 17 13.6 17 L6.4 17 C2.62 17 2 16.49 2 13.33 L2 11.06 C2 9.23 2.23 8.74 3.63 7.57 Z"/><path d="M7.86 14 L12.13 14"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.86 14 L12.13 14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.63 7.57 L6.82 4.91 C9.54 2.64 10.45 2.64 13.17 4.91 L16.36 7.57 C17.76 8.74 18 9.23 18 11.06 L18 13.33 C18 16.49 17.37 17 13.6 17 L6.4 17 C2.62 17 2 16.49 2 13.33 L2 11.06 C2 9.23 2.23 8.74 3.63 7.57 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.02 5.60 L5.51 3.48 C7.64 1.66 8.35 1.66 10.48 3.48 L12.97 5.60 C14.06 6.54 14.25 6.93 14.25 8.4 L14.25 10.21 C14.25 13.24 13.76 13.75 10.81 13.75 L5.18 13.75 C2.23 13.75 1.75 13.24 1.75 10.21 L1.75 8.4 C1.75 6.93 1.93 6.54 3.02 5.60 Z"/><path d="M6.33 10.75 L9.66 10.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.33 10.75 L9.66 10.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.02 5.60 L5.51 3.48 C7.64 1.66 8.35 1.66 10.48 3.48 L12.97 5.60 C14.06 6.54 14.25 6.93 14.25 8.4 L14.25 10.21 C14.25 13.24 13.76 13.75 10.81 13.75 L5.18 13.75 C2.23 13.75 1.75 13.24 1.75 10.21 L1.75 8.4 C1.75 6.93 1.93 6.54 3.02 5.60 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Home (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HomeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
