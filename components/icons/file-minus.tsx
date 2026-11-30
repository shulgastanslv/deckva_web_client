import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M11.10 2 L7.87 2 C4.55 2 4 2.59 4 6.16 L4 13.14 C4 17.31 4.68 18 8.8 18 L11.58 18 C15.37 18 16 17.31 16 13.14 L16 7.54 A1.5 1.5 0 0 0 15.58 6.51 L12.17 2.48 A1.5 1.5 0 0 0 11.10 2 Z"/><path d="M12 2.55 L12 4.77 A2 2 0 0 0 13.88 7 L15.52 7"/><path d="M7.61 12 L12.70 12"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M12 2.55 L12 4.77 A2 2 0 0 0 13.88 7 L15.52 7" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M7.61 12 L12.70 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M11.10 2 L7.87 2 C4.55 2 4 2.59 4 6.16 L4 13.14 C4 17.31 4.68 18 8.8 18 L11.58 18 C15.37 18 16 17.31 16 13.14 L16 7.54 A1.5 1.5 0 0 0 15.58 6.51 L12.17 2.48 A1.5 1.5 0 0 0 11.10 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8.57 1.75 L6.15 1.75 C3.66 1.75 3.25 2.16 3.25 4.66 L3.25 10.61 C3.25 13.73 3.76 14.25 6.85 14.25 L8.94 14.25 C12.20 14.25 12.75 13.73 12.75 10.61 L12.75 5.73 A1.2 1.2 0 0 0 12.38 4.90 L9.40 2.09 A1.2 1.2 0 0 0 8.57 1.75 Z"/><path d="M9.25 2.13 L9.25 3.69 A1.6 1.6 0 0 0 10.89 5.25 L12.33 5.25"/><path d="M5.96 9.75 L9.86 9.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M9.25 2.13 L9.25 3.69 A1.6 1.6 0 0 0 10.89 5.25 L12.33 5.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M5.96 9.75 L9.86 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.57 1.75 L6.15 1.75 C3.66 1.75 3.25 2.16 3.25 4.66 L3.25 10.61 C3.25 13.73 3.76 14.25 6.85 14.25 L8.94 14.25 C12.20 14.25 12.75 13.73 12.75 10.61 L12.75 5.73 A1.2 1.2 0 0 0 12.38 4.90 L9.40 2.09 A1.2 1.2 0 0 0 8.57 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** File minus (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FileMinusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
