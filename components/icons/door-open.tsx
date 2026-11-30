import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.41 17 L17.83 17 M9 3 L6.68 3 A2.06 2.06 0 0 0 5 4.96 L5 17"/><path d="M10.33 3.76 L13.93 4.50 A1.29 1.29 0 0 1 15 5.7 L15 14.99 A1.29 1.29 0 0 1 13.88 16.20 L10.28 16.79 A1.03 1.03 0 0 1 9 15.82 L9 4.72 A1.03 1.03 0 0 1 10.33 3.76 Z"/><circle cx="11.18" cy="10.36" r="1.03" fill="currentColor" stroke="none"/>';
const s20 = '<path d="M2.41 17 L17.83 17 M9 3 L6.68 3 A2.06 2.06 0 0 0 5 4.96 L5 17"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="11.18" cy="10.36" r="1.03" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M10.33 3.76 L13.93 4.50 A1.29 1.29 0 0 1 15 5.7 L15 14.99 A1.29 1.29 0 0 1 13.88 16.20 L10.28 16.79 A1.03 1.03 0 0 1 9 15.82 L9 4.72 A1.03 1.03 0 0 1 10.33 3.76 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.68 13.75 L14.52 13.75 M7.75 2.25 L5.43 2.25 A1.65 1.65 0 0 0 3.75 3.86 L3.75 13.75"/><path d="M8.75 2.87 L11.45 3.48 A1.03 1.03 0 0 1 12.25 4.46 L12.25 12.10 A1.03 1.03 0 0 1 11.41 13.09 L8.71 13.57 A0.82 0.82 0 0 1 7.75 12.78 L7.75 3.66 A0.82 0.82 0 0 1 8.75 2.87 Z"/><circle cx="9.38" cy="8.30" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<path d="M1.68 13.75 L14.52 13.75 M7.75 2.25 L5.43 2.25 A1.65 1.65 0 0 0 3.75 3.86 L3.75 13.75"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="9.38" cy="8.30" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M8.75 2.87 L11.45 3.48 A1.03 1.03 0 0 1 12.25 4.46 L12.25 12.10 A1.03 1.03 0 0 1 11.41 13.09 L8.71 13.57 A0.82 0.82 0 0 1 7.75 12.78 L7.75 3.66 A0.82 0.82 0 0 1 8.75 2.87 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Door open (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DoorOpenIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
