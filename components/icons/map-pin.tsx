import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10.87 17.33 C10.35 17.79 9.64 17.79 9.12 17.33 C6.51 14.97 3.59 11.64 3.59 8.20 A6.41 6.41 0 0 1 16.41 8.20 C16.41 11.64 13.48 14.97 10.87 17.33 Z"/><circle cx="10" cy="8.20" r="2.30"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="8.20" r="2.30" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M10.87 17.33 C10.35 17.79 9.64 17.79 9.12 17.33 C6.51 14.97 3.59 11.64 3.59 8.20 A6.41 6.41 0 0 1 16.41 8.20 C16.41 11.64 13.48 14.97 10.87 17.33 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8.69 13.86 C8.28 14.23 7.71 14.23 7.30 13.86 C5.21 11.97 2.87 9.31 2.87 6.56 A5.12 5.12 0 0 1 13.12 6.56 C13.12 9.31 10.79 11.97 8.69 13.86 Z"/><circle cx="8" cy="6.56" r="1.84"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="8" cy="6.56" r="1.84" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M8.69 13.86 C8.28 14.23 7.71 14.23 7.30 13.86 C5.21 11.97 2.87 9.31 2.87 6.56 A5.12 5.12 0 0 1 13.12 6.56 C13.12 9.31 10.79 11.97 8.69 13.86 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Map pin (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MapPinIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
