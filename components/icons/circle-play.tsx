import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.93 10 A8 8 0 1 0 17.93 10 A8 8 0 1 0 1.93 10 Z"/><path d="M9.66 7.39 L12.46 9.05 A1.10 1.10 0 0 1 12.46 10.95 L9.66 12.60 A1.10 1.10 0 0 1 8 11.65 L8 8.34 A1.10 1.10 0 0 1 9.66 7.39 Z" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9.66 7.39 L12.46 9.05 A1.10 1.10 0 0 1 12.46 10.95 L9.66 12.60 A1.10 1.10 0 0 1 8 11.65 L8 8.34 A1.10 1.10 0 0 1 9.66 7.39 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M1.93 10 A8 8 0 1 0 17.93 10 A8 8 0 1 0 1.93 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.39 8 A6.4 6.4 0 1 0 14.19 8 A6.4 6.4 0 1 0 1.39 8 Z"/><path d="M7.58 5.91 L9.81 7.24 A0.88 0.88 0 0 1 9.81 8.76 L7.58 10.08 A0.88 0.88 0 0 1 6.25 9.32 L6.25 6.67 A0.88 0.88 0 0 1 7.58 5.91 Z" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.58 5.91 L9.81 7.24 A0.88 0.88 0 0 1 9.81 8.76 L7.58 10.08 A0.88 0.88 0 0 1 6.25 9.32 L6.25 6.67 A0.88 0.88 0 0 1 7.58 5.91 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M1.39 8 A6.4 6.4 0 1 0 14.19 8 A6.4 6.4 0 1 0 1.39 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle play (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CirclePlayIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
