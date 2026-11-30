import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2 L10 2 C14.29 2 15 2.71 15 7 L15 13 C15 17.29 14.29 18 10 18 L10 18 C5.71 18 5 17.29 5 13 L5 7 C5 2.71 5.71 2 10 2 Z"/><path d="M8.75 15 L11.25 15"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.75 15 L11.25 15" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 2 L10 2 C14.29 2 15 2.71 15 7 L15 13 C15 17.29 14.29 18 10 18 L10 18 C5.71 18 5 17.29 5 13 L5 7 C5 2.71 5.71 2 10 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8.25 1.85 L8.25 1.85 C11.68 1.85 12.25 2.41 12.25 5.85 L12.25 10.65 C12.25 14.08 11.68 14.65 8.25 14.65 L8.25 14.65 C4.81 14.65 4.25 14.08 4.25 10.65 L4.25 5.85 C4.25 2.41 4.81 1.85 8.25 1.85 Z"/><path d="M7.25 12.25 L9.25 12.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.25 12.25 L9.25 12.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.25 1.85 L8.25 1.85 C11.68 1.85 12.25 2.41 12.25 5.85 L12.25 10.65 C12.25 14.08 11.68 14.65 8.25 14.65 L8.25 14.65 C4.81 14.65 4.25 14.08 4.25 10.65 L4.25 5.85 C4.25 2.41 4.81 1.85 8.25 1.85 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Smartphone (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SmartphoneIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
