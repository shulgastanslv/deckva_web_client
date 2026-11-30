import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.75 6 L12.25 6 C16.85 6 17.62 6.78 17.62 11.52 L17.62 11.52 C17.62 16.22 16.85 17 12.25 17 L7.75 17 C3.14 17 2.37 16.22 2.37 11.52 L2.37 11.52 C2.37 6.78 3.14 6 7.75 6 Z"/><path d="M7 6 L7 5.18 A2.05 2.05 0 0 1 9 3 L11 3 A2.05 2.05 0 0 1 13 5.18 L13 6"/><path d="M8.75 11 L11.25 11"/>';
const s20 = '<path d="M7 6 L7 5.18 A2.05 2.05 0 0 1 9 3 L11 3 A2.05 2.05 0 0 1 13 5.18 L13 6"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.75 11 L11.25 11" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.75 6 L12.25 6 C16.85 6 17.62 6.78 17.62 11.52 L17.62 11.52 C17.62 16.22 16.85 17 12.25 17 L7.75 17 C3.14 17 2.37 16.22 2.37 11.52 L2.37 11.52 C2.37 6.78 3.14 6 7.75 6 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.37 4.75 L10.12 4.75 C13.83 4.75 14.44 5.37 14.44 9.14 L14.44 9.14 C14.44 12.66 13.83 13.25 10.12 13.25 L6.37 13.25 C2.66 13.25 2.05 12.66 2.05 9.14 L2.05 9.14 C2.05 5.37 2.66 4.75 6.37 4.75 Z"/><path d="M5.75 4.75 L5.75 4.06 A1.64 1.64 0 0 1 7.41 2.25 L9.08 2.25 A1.64 1.64 0 0 1 10.75 4.06 L10.75 4.75"/><path d="M7.20 8.75 L9.29 8.75"/>';
const s16 = '<path d="M5.75 4.75 L5.75 4.06 A1.64 1.64 0 0 1 7.41 2.25 L9.08 2.25 A1.64 1.64 0 0 1 10.75 4.06 L10.75 4.75"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.20 8.75 L9.29 8.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.37 4.75 L10.12 4.75 C13.83 4.75 14.44 5.37 14.44 9.14 L14.44 9.14 C14.44 12.66 13.83 13.25 10.12 13.25 L6.37 13.25 C2.66 13.25 2.05 12.66 2.05 9.14 L2.05 9.14 C2.05 5.37 2.66 4.75 6.37 4.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Briefcase (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BriefcaseIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
