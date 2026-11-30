import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.00 10 A8 8 0 1 0 17.99 10 A8 8 0 1 0 2.00 10 Z"/><path d="M8.37 7 L11.62 7 A1.37 1.37 0 0 1 13 8.37 L13 11.62 A1.37 1.37 0 0 1 11.62 13 L8.37 13 A1.37 1.37 0 0 1 7 11.62 L7 8.37 A1.37 1.37 0 0 1 8.37 7 Z" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.65 7 L11.34 7 A1.65 1.65 0 0 1 13 8.65 L13 11.34 A1.65 1.65 0 0 1 11.34 13 L8.65 13 A1.65 1.65 0 0 1 7 11.34 L7 8.65 A1.65 1.65 0 0 1 8.65 7 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M2.00 10 A8 8 0 1 0 17.99 10 A8 8 0 1 0 2.00 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.75 8 A6.4 6.4 0 1 0 14.24 8 A6.4 6.4 0 1 0 1.75 8 Z"/><path d="M6.78 5.75 L9.21 5.75 A1.10 1.10 0 0 1 10.25 6.78 L10.25 9.21 A1.10 1.10 0 0 1 9.21 10.25 L6.78 10.25 A1.10 1.10 0 0 1 5.75 9.21 L5.75 6.78 A1.10 1.10 0 0 1 6.78 5.75 Z" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.99 5.75 L9.00 5.75 A1.32 1.32 0 0 1 10.25 6.99 L10.25 9.00 A1.32 1.32 0 0 1 9.00 10.25 L6.99 10.25 A1.32 1.32 0 0 1 5.75 9.00 L5.75 6.99 A1.32 1.32 0 0 1 6.99 5.75 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M1.75 8 A6.4 6.4 0 1 0 14.24 8 A6.4 6.4 0 1 0 1.75 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle stop (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleStopIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
