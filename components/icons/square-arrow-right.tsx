import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z"/><path d="M6.28 10 L12.81 10 M10.28 6.57 L12.17 8.45 C13.02 9.31 13.02 10.69 12.17 11.54 L10.28 13.42"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.28 10 L12.81 10 M10.28 6.57 L12.17 8.45 C13.02 9.31 13.02 10.69 12.17 11.54 L10.28 13.42" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.46 14.25 6.78 L14.25 9.6 C14.25 13.59 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.59 1.75 9.6 L1.75 6.78 C1.75 2.46 2.43 1.75 6.59 1.75 Z"/><path d="M5.09 8.25 L10.19 8.25 M8.22 5.46 L9.69 6.99 C10.36 7.68 10.36 8.76 9.69 9.40 L8.22 10.82"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.09 8.25 L10.19 8.25 M8.22 5.46 L9.69 6.99 C10.36 7.68 10.36 8.76 9.69 9.40 L8.22 10.82" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.46 14.25 6.78 L14.25 9.6 C14.25 13.59 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.59 1.75 9.6 L1.75 6.78 C1.75 2.46 2.43 1.75 6.59 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square arrow right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareArrowRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
