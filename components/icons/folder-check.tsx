import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 11.23 L2 6.76 C2 4.40 2.37 4 4.66 4 L6.01 4 C7.14 4 7.46 4.14 8.26 5 L8.26 5 C9.06 5.85 9.38 6 10.51 6 L13.6 6 C17.37 6 18 6.60 18 10.23 L18 11.23 C18 15.32 17.29 16 13.04 16 L6.96 16 C2.70 16 2 15.32 2 11.23 Z"/><path d="M7.33 11.12 L8.36 12.11 C8.82 12.56 9.57 12.56 10.04 12.11 L12.66 9.59"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.33 11.12 L8.36 12.11 C8.82 12.56 9.57 12.56 10.04 12.11 L12.66 9.59" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 11.23 L2 6.76 C2 4.40 2.37 4 4.66 4 L6.01 4 C7.14 4 7.46 4.14 8.26 5 L8.26 5 C9.06 5.85 9.38 6 10.51 6 L13.6 6 C17.37 6 18 6.60 18 10.23 L18 11.23 C18 15.32 17.29 16 13.04 16 L6.96 16 C2.70 16 2 15.32 2 11.23 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.75 9.19 L1.75 5.40 C1.75 3.55 2.04 3.25 3.83 3.25 L4.88 3.25 C5.77 3.25 6.02 3.35 6.64 4 L6.64 4 C7.27 4.64 7.52 4.75 8.40 4.75 L10.81 4.75 C13.76 4.75 14.25 5.26 14.25 8.34 L14.25 9.19 C14.25 12.67 13.7 13.25 10.37 13.25 L5.62 13.25 C2.3 13.25 1.75 12.67 1.75 9.19 Z"/><path d="M5.91 9.10 L6.71 9.94 C7.08 10.32 7.66 10.32 8.03 9.94 L10.08 7.80"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.91 9.10 L6.71 9.94 C7.08 10.32 7.66 10.32 8.03 9.94 L10.08 7.80" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.75 9.19 L1.75 5.40 C1.75 3.55 2.04 3.25 3.83 3.25 L4.88 3.25 C5.77 3.25 6.02 3.35 6.64 4 L6.64 4 C7.27 4.64 7.52 4.75 8.40 4.75 L10.81 4.75 C13.76 4.75 14.25 5.26 14.25 8.34 L14.25 9.19 C14.25 12.67 13.7 13.25 10.37 13.25 L5.62 13.25 C2.3 13.25 1.75 12.67 1.75 9.19 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Folder check (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FolderCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
