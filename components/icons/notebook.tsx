import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.01 2 L11.59 2 C15.37 2 16 2.64 16 6.51 L16 13.48 C16 17.35 15.37 18 11.59 18 L8.01 18 C4.56 18 4 17.35 4 13.48 L4 6.51 C4 2.64 4.56 2 8.01 2 Z"/><path d="M2.45 6 L5.41 6 M2.45 10 L5.41 10 M2.45 14 L5.41 14"/><path d="M8 2 L8 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2.45 6 L5.41 6 M2.45 10 L5.41 10 M2.45 14 L5.41 14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M8 0.71 L8 19.29" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.01 2 L11.59 2 C15.37 2 16 2.64 16 6.51 L16 13.48 C16 17.35 15.37 18 11.59 18 L8.01 18 C4.56 18 4 17.35 4 13.48 L4 6.51 C4 2.64 4.56 2 8.01 2 Z" fill="currentColor"/></g><path d="M2.45 6 L5.41 6 M2.45 10 L5.41 10 M2.45 14 L5.41 14"/>';
const o16 = '<path d="M6.76 1.75 L9.67 1.75 C12.74 1.75 13.25 2.23 13.25 5.19 L13.25 10.86 C13.25 13.76 12.74 14.25 9.67 14.25 L6.76 14.25 C3.74 14.25 3.25 13.76 3.25 10.86 L3.25 5.19 C3.25 2.23 3.74 1.75 6.76 1.75 Z"/><path d="M2.01 4.75 L4.48 4.75 M2.01 8.25 L4.48 8.25 M2.01 11.25 L4.48 11.25"/><path d="M6.75 1.75 L6.75 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M2.01 4.75 L4.48 4.75 M2.01 8.25 L4.48 8.25 M2.01 11.25 L4.48 11.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M6.75 0.71 L6.75 15.28" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.76 1.75 L9.67 1.75 C12.74 1.75 13.25 2.23 13.25 5.19 L13.25 10.86 C13.25 13.76 12.74 14.25 9.67 14.25 L6.76 14.25 C3.74 14.25 3.25 13.76 3.25 10.86 L3.25 5.19 C3.25 2.23 3.74 1.75 6.76 1.75 Z" fill="currentColor"/></g><path d="M2.01 4.75 L4.48 4.75 M2.01 8.25 L4.48 8.25 M2.01 11.25 L4.48 11.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Notebook (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function NotebookIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
