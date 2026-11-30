import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="8.4" r="6.4"/><circle cx="10" cy="8.4" r="2.4"/><path d="M10 14.8 L10 18 M6.26 18 L13.73 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.6 8.4 A2.4 2.4 0 1 0 12.4 8.4 A2.4 2.4 0 1 0 7.6 8.4 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><circle cx="10" cy="8.4" r="6.4" fill="currentColor"/></g><path d="M10 14.8 L10 18 M6.26 18 L13.73 18"/>';
const o16 = '<circle cx="8.25" cy="6.57" r="5.12"/><circle cx="8.25" cy="6.57" r="1.92"/><path d="M8.25 11.69 L8.25 14.25 M5.26 14.25 L11.23 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.33 6.57 A1.92 1.92 0 1 0 10.17 6.57 A1.92 1.92 0 1 0 6.33 6.57 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><circle cx="8.25" cy="6.57" r="5.12" fill="currentColor"/></g><path d="M8.25 11.69 L8.25 14.25 M5.26 14.25 L11.23 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Webcam (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WebcamIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
