import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M12.19 2 L9.88 2 C7.41 2 7 2.41 7 4.94 L7 10.35 C7 14.34 7.60 15 11.29 15 L12.53 15 C16.36 15 17 14.36 17 10.5 L17 6.62 A1.5 1.5 0 0 0 16.56 5.58 L13.18 2.41 A1.5 1.5 0 0 0 12.19 2 Z"/><path d="M13 2.47 L13 4.11 A2 2 0 0 0 15 6 L16.5 6"/><path d="M4 5.52 L4 15 A3 3 0 0 0 7 18 L13.5 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M13 2.47 L13 4.11 A2 2 0 0 0 15 6 L16.5 6" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M12.19 2 L9.88 2 C7.41 2 7 2.41 7 4.94 L7 10.35 C7 14.34 7.60 15 11.29 15 L12.53 15 C16.36 15 17 14.36 17 10.5 L17 6.62 A1.5 1.5 0 0 0 16.56 5.58 L13.18 2.41 A1.5 1.5 0 0 0 12.19 2 Z" fill="currentColor"/></g><path d="M4 5.52 L4 15 A3 3 0 0 0 7 18 L13.5 18"/>';
const o16 = '<path d="M9.58 1.25 L7.65 1.25 C5.59 1.25 5.25 1.61 5.25 3.82 L5.25 8.37 C5.25 11.7 5.75 12.25 8.82 12.25 L9.86 12.25 C13.19 12.25 13.75 11.71 13.75 8.5 L13.75 5.26 A1.2 1.2 0 0 0 13.36 4.38 L10.41 1.61 A1.2 1.2 0 0 0 9.58 1.25 Z"/><path d="M10.25 1.66 L10.25 3.10 A1.6 1.6 0 0 0 12 4.75 L13.31 4.75"/><path d="M2.75 4.33 L2.75 12.25 A2.4 2.4 0 0 0 5.25 14.25 L10.68 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M10.25 1.66 L10.25 3.10 A1.6 1.6 0 0 0 12 4.75 L13.31 4.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M9.58 1.25 L7.65 1.25 C5.59 1.25 5.25 1.61 5.25 3.82 L5.25 8.37 C5.25 11.7 5.75 12.25 8.82 12.25 L9.86 12.25 C13.19 12.25 13.75 11.71 13.75 8.5 L13.75 5.26 A1.2 1.2 0 0 0 13.36 4.38 L10.41 1.61 A1.2 1.2 0 0 0 9.58 1.25 Z" fill="currentColor"/></g><path d="M2.75 4.33 L2.75 12.25 A2.4 2.4 0 0 0 5.25 14.25 L10.68 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Files (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FilesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
