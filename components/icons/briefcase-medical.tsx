import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.75 6 L12.25 6 C16.92 6 17.70 6.85 17.70 12 L17.70 12 C17.70 16.29 16.92 17 12.25 17 L7.75 17 C3.07 17 2.29 16.29 2.29 12 L2.29 12 C2.29 6.85 3.07 6 7.75 6 Z"/><path d="M7 6 L7 5.18 A2.09 2.09 0 0 1 9 3 L11 3 A2.09 2.09 0 0 1 13 5.18 L13 6"/><path d="M10 9.42 L10 14.14 M7.75 12 L12.25 12"/>';
const s20 = '<path d="M7 6 L7 5.18 A2.09 2.09 0 0 1 9 3 L11 3 A2.09 2.09 0 0 1 13 5.18 L13 6"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 9.42 L10 14.14 M7.75 12 L12.25 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.75 6 L12.25 6 C16.92 6 17.70 6.85 17.70 12 L17.70 12 C17.70 16.29 16.92 17 12.25 17 L7.75 17 C3.07 17 2.29 16.29 2.29 12 L2.29 12 C2.29 6.85 3.07 6 7.75 6 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.87 4.75 L9.62 4.75 C13.39 4.75 14.01 5.38 14.01 9.25 L14.01 9.25 C14.01 13.11 13.39 13.75 9.62 13.75 L5.87 13.75 C2.11 13.75 1.48 13.11 1.48 9.25 L1.48 9.25 C1.48 5.38 2.11 4.75 5.87 4.75 Z"/><path d="M5.25 4.75 L5.25 4.20 A1.67 1.67 0 0 1 6.91 2.75 L8.58 2.75 A1.67 1.67 0 0 1 10.25 4.20 L10.25 4.75"/><path d="M7.75 7.32 L7.75 11.17 M5.87 9.25 L9.62 9.25"/>';
const s16 = '<path d="M5.25 4.75 L5.25 4.20 A1.67 1.67 0 0 1 6.91 2.75 L8.58 2.75 A1.67 1.67 0 0 1 10.25 4.20 L10.25 4.75"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.75 7.32 L7.75 11.17 M5.87 9.25 L9.62 9.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.87 4.75 L9.62 4.75 C13.39 4.75 14.01 5.38 14.01 9.25 L14.01 9.25 C14.01 13.11 13.39 13.75 9.62 13.75 L5.87 13.75 C2.11 13.75 1.48 13.11 1.48 9.25 L1.48 9.25 C1.48 5.38 2.11 4.75 5.87 4.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Briefcase medical (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BriefcaseMedicalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
