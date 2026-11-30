import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.41 10.92 C2 10.35 2 9.64 2.41 9.07 C4.46 6.10 7.12 4.35 10 4.35 C12.87 4.35 15.53 6.10 17.59 9.07 C18 9.64 18 10.35 17.59 10.92 C15.53 13.89 12.87 15.64 10 15.64 C7.12 15.64 4.46 13.89 2.41 10.92 Z"/><circle cx="10" cy="10" r="3.07"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.92 10 A3.07 3.07 0 1 0 13.07 10 A3.07 3.07 0 1 0 6.92 10 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.41 10.92 C2 10.35 2 9.64 2.41 9.07 C4.46 6.10 7.12 4.35 10 4.35 C12.87 4.35 15.53 6.10 17.59 9.07 C18 9.64 18 10.35 17.59 10.92 C15.53 13.89 12.87 15.64 10 15.64 C7.12 15.64 4.46 13.89 2.41 10.92 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.92 8.73 C1.6 8.28 1.6 7.71 1.92 7.26 C3.56 4.88 5.70 3.48 8 3.48 C10.29 3.48 12.43 4.88 14.07 7.26 C14.4 7.71 14.4 8.28 14.07 8.73 C12.43 11.11 10.29 12.51 8 12.51 C5.70 12.51 3.56 11.11 1.92 8.73 Z"/><circle cx="8" cy="8" r="2.46"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.53 8 A2.46 2.46 0 1 0 10.46 8 A2.46 2.46 0 1 0 5.53 8 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.92 8.73 C1.6 8.28 1.6 7.71 1.92 7.26 C3.56 4.88 5.70 3.48 8 3.48 C10.29 3.48 12.43 4.88 14.07 7.26 C14.4 7.71 14.4 8.28 14.07 8.73 C12.43 11.11 10.29 12.51 8 12.51 C5.70 12.51 3.56 11.11 1.92 8.73 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Eye (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function EyeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
