import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z"/><path d="M8 7.42 L6.58 8.84 C5.94 9.48 5.94 10.51 6.58 11.15 L8 12.57 M12 7.42 L13.41 8.84 C14.05 9.48 14.05 10.51 13.41 11.15 L12 12.57"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8 7.42 L6.58 8.84 C5.94 9.48 5.94 10.51 6.58 11.15 L8 12.57 M12 7.42 L13.41 8.84 C14.05 9.48 14.05 10.51 13.41 11.15 L12 12.57" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.43 1.75 6.59 1.75 Z"/><path d="M6.43 5.99 L5.33 7.09 C4.83 7.59 4.83 8.40 5.33 8.90 L6.43 10.00 M9.56 5.99 L10.66 7.09 C11.16 7.59 11.16 8.40 10.66 8.90 L9.56 10.00"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.43 5.99 L5.33 7.09 C4.83 7.59 4.83 8.40 5.33 8.90 L6.43 10.00 M9.56 5.99 L10.66 7.09 C11.16 7.59 11.16 8.40 10.66 8.90 L9.56 10.00" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.43 1.75 6.59 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square code (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareCodeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
