import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 11.23 L2 6.76 C2 4.40 2.35 4 4.5 4 L5.76 4 C6.94 4 7.28 4.14 8.14 5 L8.14 5 C9.00 5.85 9.34 6 10.55 6 L13.85 6 C17.41 6 18 6.60 18 10.23 L18 11.23 C18 15.32 17.34 16 13.25 16 L6.74 16 C2.66 16 2 15.32 2 11.23 Z"/><path d="M6 9.07 L6 12.66 M10 9.07 L10 10.61 M14 9.07 L14 11.64"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6 9.07 L6 12.66 M10 9.07 L10 10.61 M14 9.07 L14 11.64" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 11.23 L2 6.76 C2 4.40 2.35 4 4.5 4 L5.76 4 C6.94 4 7.28 4.14 8.14 5 L8.14 5 C9.00 5.85 9.34 6 10.55 6 L13.85 6 C17.41 6 18 6.60 18 10.23 L18 11.23 C18 15.32 17.34 16 13.25 16 L6.74 16 C2.66 16 2 15.32 2 11.23 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.75 9.19 L1.75 5.40 C1.75 3.55 2.06 3.25 3.93 3.25 L5.04 3.25 C5.95 3.25 6.21 3.35 6.85 4 L6.85 4 C7.50 4.64 7.75 4.75 8.59 4.75 L10.66 4.75 C13.73 4.75 14.25 5.26 14.25 8.34 L14.25 9.19 C14.25 12.67 13.67 13.25 10.28 13.25 L5.80 13.25 C2.32 13.25 1.75 12.67 1.75 9.19 Z"/><path d="M5.25 7.36 L5.25 10.41 M8.25 7.36 L8.25 8.67 M10.75 7.36 L10.75 9.54"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.25 7.36 L5.25 10.41 M8.25 7.36 L8.25 8.67 M10.75 7.36 L10.75 9.54" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.75 9.19 L1.75 5.40 C1.75 3.55 2.06 3.25 3.93 3.25 L5.04 3.25 C5.95 3.25 6.21 3.35 6.85 4 L6.85 4 C7.50 4.64 7.75 4.75 8.59 4.75 L10.66 4.75 C13.73 4.75 14.25 5.26 14.25 8.34 L14.25 9.19 C14.25 12.67 13.67 13.25 10.28 13.25 L5.80 13.25 C2.32 13.25 1.75 12.67 1.75 9.19 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Folder kanban (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FolderKanbanIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
