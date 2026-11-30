import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.99 10 A8 8 0 1 0 17.99 10 A8 8 0 1 0 1.99 10 Z"/><path d="M8 6.96 L8 13.03 M12 6.96 L12 13.03"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8 6.96 L8 13.03 M12 6.96 L12 13.03" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.99 10 A8 8 0 1 0 17.99 10 A8 8 0 1 0 1.99 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.45 8 A6.4 6.4 0 1 0 14.55 8 A6.4 6.4 0 1 0 1.45 8 Z"/><path d="M6.25 5.57 L6.25 10.42 M9.75 5.57 L9.75 10.42"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.25 5.57 L6.25 10.42 M9.75 5.57 L9.75 10.42" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.45 8 A6.4 6.4 0 1 0 14.55 8 A6.4 6.4 0 1 0 1.45 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle pause (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CirclePauseIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
