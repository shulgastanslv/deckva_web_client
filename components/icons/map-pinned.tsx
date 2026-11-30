import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10.67 13.87 C10.27 14.23 9.72 14.23 9.32 13.87 C7.30 12.05 5.04 9.48 5.04 6.82 A4.95 4.95 0 0 1 14.95 6.82 C14.95 9.48 12.69 12.05 10.67 13.87 Z"/><circle cx="10" cy="6.82" r="1.77"/><path d="M4.41 13.81 C2.63 14.41 2.12 15.18 2.12 15.84 C2.12 17.11 5.68 17.87 10 17.87 C14.31 17.87 17.87 17.11 17.87 15.84 C17.87 15.18 17.36 14.41 15.58 13.81"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="6.82" r="1.77" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M10.67 13.87 C10.27 14.23 9.72 14.23 9.32 13.87 C7.30 12.05 5.04 9.48 5.04 6.82 A4.95 4.95 0 0 1 14.95 6.82 C14.95 9.48 12.69 12.05 10.67 13.87 Z" fill="currentColor"/></g><path d="M4.41 13.81 C2.63 14.41 2.12 15.18 2.12 15.84 C2.12 17.11 5.68 17.87 10 17.87 C14.31 17.87 17.87 17.11 17.87 15.84 C17.87 15.18 17.36 14.41 15.58 13.81"/>';
const o16 = '<path d="M8.53 11.10 C8.22 11.38 7.77 11.38 7.46 11.10 C5.84 9.64 4.03 7.58 4.03 5.46 A3.96 3.96 0 0 1 11.96 5.46 C11.96 7.58 10.15 9.64 8.53 11.10 Z"/><circle cx="8" cy="5.46" r="1.42"/><path d="M3.53 11.04 C2.10 11.53 1.70 12.14 1.70 12.67 C1.70 13.68 4.54 14.29 8 14.29 C11.45 14.29 14.29 13.68 14.29 12.67 C14.29 12.14 13.89 11.53 12.47 11.04"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="8" cy="5.46" r="1.42" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M8.53 11.10 C8.22 11.38 7.77 11.38 7.46 11.10 C5.84 9.64 4.03 7.58 4.03 5.46 A3.96 3.96 0 0 1 11.96 5.46 C11.96 7.58 10.15 9.64 8.53 11.10 Z" fill="currentColor"/></g><path d="M3.53 11.04 C2.10 11.53 1.70 12.14 1.70 12.67 C1.70 13.68 4.54 14.29 8 14.29 C11.45 14.29 14.29 13.68 14.29 12.67 C14.29 12.14 13.89 11.53 12.47 11.04"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Map pinned (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MapPinnedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
