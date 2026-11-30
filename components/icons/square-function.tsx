import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.91 18 8.43 L18 12.01 C18 17.15 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.15 2 12.01 L2 8.43 C2 2.91 2.88 2 8.2 2 Z"/><path d="M7.42 14.13 C8.85 14.13 9.25 13.31 9.6 10.27 L10.4 7.33 C10.74 6.14 11.54 5.85 12.57 6.14 M7.42 10 L12.28 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.42 14.13 C8.85 14.13 9.25 13.31 9.6 10.27 L10.4 7.33 C10.74 6.14 11.54 5.85 12.57 6.14 M7.42 10 L12.28 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.91 18 8.43 L18 12.01 C18 17.15 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.15 2 12.01 L2 8.43 C2 2.91 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.57 L14.25 9.38 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.38 L1.75 6.57 C1.75 2.43 2.43 1.75 6.59 1.75 Z"/><path d="M5.99 11.11 C7.10 11.11 7.42 10.44 7.68 7.97 L8.31 5.75 C8.58 4.86 9.20 4.63 10.00 4.86 M5.99 7.75 L9.78 7.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.99 11.11 C7.10 11.11 7.42 10.44 7.68 7.97 L8.31 5.75 C8.58 4.86 9.20 4.63 10.00 4.86 M5.99 7.75 L9.78 7.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.57 L14.25 9.38 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.38 L1.75 6.57 C1.75 2.43 2.43 1.75 6.59 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square function (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareFunctionIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
