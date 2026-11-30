import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.78 3 L12.21 3 C17.17 3 18 3.81 18 8.74 L18 11.02 C18 16.14 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.14 2 11.02 L2 8.74 C2 3.81 2.82 3 7.78 3 Z"/><path d="M6 7.76 L7.32 8.92 C7.89 9.43 7.89 10.32 7.32 10.83 L6 12"/><path d="M10.53 12 L13.73 12"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6 7.76 L7.32 8.92 C7.89 9.43 7.89 10.32 7.32 10.83 L6 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M10.53 12 L13.73 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.78 3 L12.21 3 C17.17 3 18 3.81 18 8.74 L18 11.02 C18 16.14 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.14 2 11.02 L2 8.74 C2 3.81 2.82 3 7.78 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.27 2.75 L9.72 2.75 C13.60 2.75 14.25 3.38 14.25 7.21 L14.25 8.98 C14.25 13.06 13.60 13.75 9.72 13.75 L6.27 13.75 C2.39 13.75 1.75 13.06 1.75 8.98 L1.75 7.21 C1.75 3.38 2.39 2.75 6.27 2.75 Z"/><path d="M4.87 6.45 L5.90 7.36 C6.35 7.75 6.35 8.45 5.90 8.84 L4.87 9.75"/><path d="M8.41 9.75 L10.91 9.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.87 6.45 L5.90 7.36 C6.35 7.75 6.35 8.45 5.90 8.84 L4.87 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M8.41 9.75 L10.91 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.27 2.75 L9.72 2.75 C13.60 2.75 14.25 3.38 14.25 7.21 L14.25 8.98 C14.25 13.06 13.60 13.75 9.72 13.75 L6.27 13.75 C2.39 13.75 1.75 13.06 1.75 8.98 L1.75 7.21 C1.75 3.38 2.39 2.75 6.27 2.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Terminal (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TerminalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
