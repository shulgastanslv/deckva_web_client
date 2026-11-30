import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z"/><path d="M7.14 7.14 L12.85 12.85 M12.85 7.14 L7.14 12.85"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.14 7.14 L12.85 12.85 M12.85 7.14 L7.14 12.85" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.43 1.75 6.59 1.75 Z"/><path d="M5.76 5.76 L10.23 10.23 M10.23 5.76 L5.76 10.23"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.76 5.76 L10.23 10.23 M10.23 5.76 L5.76 10.23" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.43 1.75 6.59 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square x (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareXIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
