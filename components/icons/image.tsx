import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z"/><circle cx="7.14" cy="7.14" r="1.59" fill="currentColor" stroke="none"/><path d="M5.42 14.57 L8.57 11.42 L11.14 14 M10.57 13.42 L12.28 11.71 L14.57 14"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.42 14.57 L8.57 11.42 L11.14 14 M10.57 13.42 L12.28 11.71 L14.57 14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="7.14" cy="7.14" r="1.59" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.28 1.75 L9.21 1.75 C13.53 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.53 14.25 9.21 14.25 L6.28 14.25 C1.96 14.25 1.25 13.56 1.25 9.40 L1.25 6.59 C1.25 2.43 1.96 1.75 6.28 1.75 Z"/><circle cx="5.42" cy="5.76" r="1.27" fill="currentColor" stroke="none"/><path d="M4.03 11.57 L6.58 9.11 L8.67 11.12 M8.21 10.67 L9.60 9.33 L11.46 11.12"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.03 11.57 L6.58 9.11 L8.67 11.12 M8.21 10.67 L9.60 9.33 L11.46 11.12" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="5.42" cy="5.76" r="1.27" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M6.28 1.75 L9.21 1.75 C13.53 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.53 14.25 9.21 14.25 L6.28 14.25 C1.96 14.25 1.25 13.56 1.25 9.40 L1.25 6.59 C1.25 2.43 1.96 1.75 6.28 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Image (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ImageIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
