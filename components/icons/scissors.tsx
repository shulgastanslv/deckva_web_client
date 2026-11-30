import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="4.75" cy="4.48" r="2.75"/><circle cx="4.75" cy="14.96" r="2.75"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.13 12.59 L17.44 2.82" stroke="#000" stroke-width="4.75" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.13 6.85 L17.44 16.62"/></g><path d="M7.13 12.59 L17.44 2.82"/>';
const s20 = '<circle cx="4.75" cy="4.48" r="2.75" fill="currentColor"/><circle cx="4.75" cy="14.96" r="2.75" fill="currentColor"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.13 12.59 L17.44 2.82" stroke="#000" stroke-width="4.75" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.13 6.85 L17.44 16.62"/></g><path d="M7.13 12.59 L17.44 2.82"/>';
const o16 = '<circle cx="3.80" cy="3.58" r="2.20"/><circle cx="3.80" cy="11.97" r="2.20"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.70 10.07 L13.95 2.26" stroke="#000" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.70 5.48 L13.95 13.29"/></g><path d="M5.70 10.07 L13.95 2.26"/>';
const s16 = '<circle cx="3.80" cy="3.58" r="2.20" fill="currentColor"/><circle cx="3.80" cy="11.97" r="2.20" fill="currentColor"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.70 10.07 L13.95 2.26" stroke="#000" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.70 5.48 L13.95 13.29"/></g><path d="M5.70 10.07 L13.95 2.26"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Scissors (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ScissorsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
