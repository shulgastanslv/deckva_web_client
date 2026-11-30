import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.78 3 L12.21 3 C17.17 3 18 3.82 18 8.84 L18 11.15 C18 16.17 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.17 2 11.15 L2 8.84 C2 3.82 2.82 3 7.78 3 Z"/><path d="M14 6.76 L14 13.23 M6.26 7.30 L7.73 8.78 C8.39 9.45 8.39 10.54 7.73 11.21 L6.26 12.69"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M14 6.76 L14 13.23 M6.26 7.30 L7.73 8.78 C8.39 9.45 8.39 10.54 7.73 11.21 L6.26 12.69" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.78 3 L12.21 3 C17.17 3 18 3.82 18 8.84 L18 11.15 C18 16.17 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.17 2 11.15 L2 8.84 C2 3.82 2.82 3 7.78 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.33 2.75 L9.83 2.75 C13.63 2.75 14.25 3.40 14.25 7.34 L14.25 9.16 C14.25 13.09 13.63 13.75 9.83 13.75 L6.33 13.75 C2.4 13.75 1.75 13.09 1.75 9.16 L1.75 7.34 C1.75 3.40 2.4 2.75 6.33 2.75 Z"/><path d="M11.25 5.71 L11.25 10.78 M5.12 6.13 L6.28 7.29 C6.81 7.82 6.81 8.67 6.28 9.20 L5.12 10.36"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M11.25 5.71 L11.25 10.78 M5.12 6.13 L6.28 7.29 C6.81 7.82 6.81 8.67 6.28 9.20 L5.12 10.36" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.33 2.75 L9.83 2.75 C13.63 2.75 14.25 3.40 14.25 7.34 L14.25 9.16 C14.25 13.09 13.63 13.75 9.83 13.75 L6.33 13.75 C2.4 13.75 1.75 13.09 1.75 9.16 L1.75 7.34 C1.75 3.40 2.4 2.75 6.33 2.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Panel right close (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PanelRightCloseIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
