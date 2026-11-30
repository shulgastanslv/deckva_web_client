import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M13.34 7.89 L14.52 9.93 C18 15.99 17.41 17 10.42 17 L9.57 17 C2.58 17 2 15.99 5.48 9.93 L6.65 7.89 C9.52 2.89 10.47 2.89 13.34 7.89 Z"/><path d="M10 7.59 L10 11.19"/><circle cx="10" cy="13.95" r="1.16" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 7.59 L10 11.19" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10" cy="13.95" r="1.16" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M13.34 7.89 L14.52 9.93 C18 15.99 17.41 17 10.42 17 L9.57 17 C2.58 17 2 15.99 5.48 9.93 L6.65 7.89 C9.52 2.89 10.47 2.89 13.34 7.89 Z" fill="currentColor"/></g>';
const o16 = '<path d="M10.92 6.46 L11.86 8.09 C14.65 12.94 14.18 13.75 8.59 13.75 L7.90 13.75 C2.31 13.75 1.85 12.94 4.63 8.09 L5.57 6.46 C7.87 2.46 8.63 2.46 10.92 6.46 Z"/><path d="M8.25 6.22 L8.25 9.10"/><circle cx="8.25" cy="11.31" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 6.22 L8.25 9.10" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8.25" cy="11.31" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M10.92 6.46 L11.86 8.09 C14.65 12.94 14.18 13.75 8.59 13.75 L7.90 13.75 C2.31 13.75 1.85 12.94 4.63 8.09 L5.57 6.46 C7.87 2.46 8.63 2.46 10.92 6.46 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Warning (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WarningIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
