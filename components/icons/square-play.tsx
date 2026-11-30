import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z"/><path d="M9.72 7.30 L12.62 9.01 A1.14 1.14 0 0 1 12.62 10.98 L9.72 12.69 A1.14 1.14 0 0 1 8 11.71 L8 8.28 A1.14 1.14 0 0 1 9.72 7.30 Z" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9.72 7.30 L12.62 9.01 A1.14 1.14 0 0 1 12.62 10.98 L9.72 12.69 A1.14 1.14 0 0 1 8 11.71 L8 8.28 A1.14 1.14 0 0 1 9.72 7.30 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.41 1.75 L9.29 1.75 C13.54 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.54 14.25 9.29 14.25 L6.41 14.25 C2.41 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.41 1.75 6.41 1.75 Z"/><path d="M7.63 5.89 L9.94 7.23 A0.91 0.91 0 0 1 9.94 8.76 L7.63 10.10 A0.91 0.91 0 0 1 6.25 9.33 L6.25 6.66 A0.91 0.91 0 0 1 7.63 5.89 Z" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.63 5.89 L9.94 7.23 A0.91 0.91 0 0 1 9.94 8.76 L7.63 10.10 A0.91 0.91 0 0 1 6.25 9.33 L6.25 6.66 A0.91 0.91 0 0 1 7.63 5.89 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M6.41 1.75 L9.29 1.75 C13.54 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.54 14.25 9.29 14.25 L6.41 14.25 C2.41 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.41 1.75 6.41 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square play (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquarePlayIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
