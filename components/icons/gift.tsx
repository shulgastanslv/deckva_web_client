import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.36 7 L12.63 7 C17.10 7 17.84 7.76 17.84 12.38 L17.84 12.61 C17.84 17.23 17.10 18 12.63 18 L7.36 18 C2.89 18 2.16 17.23 2.16 12.61 L2.16 12.38 C2.16 7.76 2.89 7 7.36 7 Z"/><path d="M10 7 L10 18"/><path d="M10 7 C8.6 3.92 5.24 3.64 5.24 5.6 C5.24 6.72 7.2 7 10 7 C12.8 7 14.76 6.72 14.76 5.6 C14.76 3.64 11.4 3.92 10 7"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 6.44 L10 19.12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.36 7 L12.63 7 C17.10 7 17.84 7.76 17.84 12.38 L17.84 12.61 C17.84 17.23 17.10 18 12.63 18 L7.36 18 C2.89 18 2.16 17.23 2.16 12.61 L2.16 12.38 C2.16 7.76 2.89 7 7.36 7 Z" fill="currentColor"/></g><path d="M10 7 C8.6 3.92 5.24 3.64 5.24 5.6 C5.24 6.72 7.2 7 10 7 C12.8 7 14.76 6.72 14.76 5.6 C14.76 3.64 11.4 3.92 10 7"/>';
const o16 = '<path d="M6.14 5.75 L10.35 5.75 C13.93 5.75 14.52 6.34 14.52 9.91 L14.52 10.08 C14.52 13.65 13.93 14.25 10.35 14.25 L6.14 14.25 C2.56 14.25 1.97 13.65 1.97 10.08 L1.97 9.91 C1.97 6.34 2.56 5.75 6.14 5.75 Z"/><path d="M8.25 5.75 L8.25 14.25"/><path d="M8.25 5.75 C7.13 3.28 4.44 3.06 4.44 4.63 C4.44 5.52 6.01 5.75 8.25 5.75 C10.49 5.75 12.05 5.52 12.05 4.63 C12.05 3.06 9.37 3.28 8.25 5.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 5.30 L8.25 15.14" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.14 5.75 L10.35 5.75 C13.93 5.75 14.52 6.34 14.52 9.91 L14.52 10.08 C14.52 13.65 13.93 14.25 10.35 14.25 L6.14 14.25 C2.56 14.25 1.97 13.65 1.97 10.08 L1.97 9.91 C1.97 6.34 2.56 5.75 6.14 5.75 Z" fill="currentColor"/></g><path d="M8.25 5.75 C7.13 3.28 4.44 3.06 4.44 4.63 C4.44 5.52 6.01 5.75 8.25 5.75 C10.49 5.75 12.05 5.52 12.05 4.63 C12.05 3.06 9.37 3.28 8.25 5.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Gift (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GiftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
