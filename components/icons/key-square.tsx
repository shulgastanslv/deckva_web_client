import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4 10 L8 10 A1.99 1.99 0 0 1 10 12 L10 16 A1.99 1.99 0 0 1 8 18 L4 18 A1.99 1.99 0 0 1 2 16 L2 12 A1.99 1.99 0 0 1 4 10 Z"/><path d="M9.37 10.62 L17.98 2.02 M14.56 5.44 L16.84 7.72"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="6" cy="14" r="1.42" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M4 10 L8 10 A1.99 1.99 0 0 1 10 12 L10 16 A1.99 1.99 0 0 1 8 18 L4 18 A1.99 1.99 0 0 1 2 16 L2 12 A1.99 1.99 0 0 1 4 10 Z" fill="currentColor"/></g><path d="M9.37 10.62 L17.98 2.02 M14.56 5.44 L16.84 7.72"/>';
const o16 = '<path d="M2.87 8.25 L6.12 8.25 A1.59 1.59 0 0 1 7.75 9.87 L7.75 13.12 A1.59 1.59 0 0 1 6.12 14.75 L2.87 14.75 A1.59 1.59 0 0 1 1.25 13.12 L1.25 9.87 A1.59 1.59 0 0 1 2.87 8.25 Z"/><path d="M7.23 8.76 L14.13 1.86 M11.39 4.60 L13.22 6.42"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="4.5" cy="11.5" r="1.14" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.87 8.25 L6.12 8.25 A1.59 1.59 0 0 1 7.75 9.87 L7.75 13.12 A1.59 1.59 0 0 1 6.12 14.75 L2.87 14.75 A1.59 1.59 0 0 1 1.25 13.12 L1.25 9.87 A1.59 1.59 0 0 1 2.87 8.25 Z" fill="currentColor"/></g><path d="M7.23 8.76 L14.13 1.86 M11.39 4.60 L13.22 6.42"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Key square (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function KeySquareIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
