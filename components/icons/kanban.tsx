import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.75 2 L12.24 2 C17.23 2 18 2.85 18 7.98 L18 12.01 C18 17.15 17.23 18 12.24 18 L7.75 18 C2.77 18 2 17.15 2 12.01 L2 7.98 C2 2.85 2.77 2 7.75 2 Z"/><path d="M6 6.13 L6 13.58 M10 6.13 L10 9.72 M14 6.13 L14 11.65"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6 6.13 L6 13.58 M10 6.13 L10 9.72 M14 6.13 L14 11.65" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.75 2 L12.24 2 C17.23 2 18 2.85 18 7.98 L18 12.01 C18 17.15 17.23 18 12.24 18 L7.75 18 C2.77 18 2 17.15 2 12.01 L2 7.98 C2 2.85 2.77 2 7.75 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.56 1.75 L9.65 1.75 C13.57 1.75 14.25 2.41 14.25 6.42 L14.25 9.57 C14.25 13.58 13.57 14.25 9.65 14.25 L6.56 14.25 C2.42 14.25 1.75 13.58 1.75 9.57 L1.75 6.42 C1.75 2.41 2.42 1.75 6.56 1.75 Z"/><path d="M5.25 4.98 L5.25 10.80 M8.25 4.98 L8.25 7.78 M10.75 4.98 L10.75 9.29"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.25 4.98 L5.25 10.80 M8.25 4.98 L8.25 7.78 M10.75 4.98 L10.75 9.29" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.56 1.75 L9.65 1.75 C13.57 1.75 14.25 2.41 14.25 6.42 L14.25 9.57 C14.25 13.58 13.57 14.25 9.65 14.25 L6.56 14.25 C2.42 14.25 1.75 13.58 1.75 9.57 L1.75 6.42 C1.75 2.41 2.42 1.75 6.56 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Kanban (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function KanbanIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
