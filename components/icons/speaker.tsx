import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.03 2 L10.96 2 C15.28 2 16 2.73 16 7.20 L16 12.79 C16 17.26 15.28 18 10.96 18 L9.03 18 C4.71 18 4 17.26 4 12.79 L4 7.20 C4 2.73 4.71 2 9.03 2 Z"/><circle cx="10" cy="12.06" r="3.09"/><circle cx="10" cy="5.87" r="1.13" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="12.06" r="4.02" fill="#000"/><circle cx="10" cy="12.06" r="2.16" fill="#fff"/><circle cx="10" cy="5.87" r="1.13" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M9.03 2 L10.96 2 C15.28 2 16 2.73 16 7.20 L16 12.79 C16 17.26 15.28 18 10.96 18 L9.03 18 C4.71 18 4 17.26 4 12.79 L4 7.20 C4 2.73 4.71 2 9.03 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M7.23 1.75 L8.76 1.75 C12.18 1.75 12.75 2.32 12.75 5.81 L12.75 10.18 C12.75 13.67 12.18 14.25 8.76 14.25 L7.23 14.25 C3.81 14.25 3.25 13.67 3.25 10.18 L3.25 5.81 C3.25 2.32 3.81 1.75 7.23 1.75 Z"/><circle cx="8" cy="9.61" r="2.47"/><circle cx="8" cy="4.77" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="8" cy="9.61" r="3.22" fill="#000"/><circle cx="8" cy="9.61" r="1.73" fill="#fff"/><circle cx="8" cy="4.77" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M7.23 1.75 L8.76 1.75 C12.18 1.75 12.75 2.32 12.75 5.81 L12.75 10.18 C12.75 13.67 12.18 14.25 8.76 14.25 L7.23 14.25 C3.81 14.25 3.25 13.67 3.25 10.18 L3.25 5.81 C3.25 2.32 3.81 1.75 7.23 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Speaker (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SpeakerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
