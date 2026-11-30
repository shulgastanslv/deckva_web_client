import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M3 3 L17 17" stroke="#000" stroke-width="4.55" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><circle cx="10" cy="10" r="5.25"/><path d="M10 1.75 L10 4.75 M10 15.25 L10 18.25 M1.75 10 L4.75 10 M15.25 10 L18.25 10"/></g><path d="M3 3 L17 17"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M3 3 L17 17" stroke="#000" stroke-width="4.55" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><circle cx="10" cy="10" r="5.25" fill="currentColor"/><path d="M10 1.75 L10 4.75 M10 15.25 L10 18.25 M1.75 10 L4.75 10 M15.25 10 L18.25 10"/></g><path d="M3 3 L17 17"/>';
const o16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M2.65 2.65 L13.85 13.85" stroke="#000" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><circle cx="8.25" cy="8.25" r="4.2"/><path d="M8.25 1.65 L8.25 4.05 M8.25 12.45 L8.25 14.85 M1.65 8.25 L4.05 8.25 M12.45 8.25 L14.85 8.25"/></g><path d="M2.65 2.65 L13.85 13.85"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M2.65 2.65 L13.85 13.85" stroke="#000" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><circle cx="8.25" cy="8.25" r="4.2" fill="currentColor"/><path d="M8.25 1.65 L8.25 4.05 M8.25 12.45 L8.25 14.85 M1.65 8.25 L4.05 8.25 M12.45 8.25 L14.85 8.25"/></g><path d="M2.65 2.65 L13.85 13.85"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Locate off (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LocateOffIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
