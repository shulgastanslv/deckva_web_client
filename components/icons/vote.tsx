import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 12 L6 5 A2 2 0 0 1 8 3 L12 3 A2 2 0 0 1 14 5 L14 12"/><path d="M8.25 7.5 L8.93 8.18 C9.24 8.49 9.75 8.49 10.06 8.18 L11.75 6.5"/><path d="M2 12 L18 12"/><path d="M4 12 L4 15 A2 2 0 0 0 6 17 L14 17 A2 2 0 0 0 16 15 L16 12"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.25 7.5 L8.93 8.18 C9.24 8.49 9.75 8.49 10.06 8.18 L11.75 6.5" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M1 12 L19 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6 12 L6 5 A2 2 0 0 1 8 3 L12 3 A2 2 0 0 1 14 5 L14 12 Z" fill="currentColor"/><path d="M4 12 L4 15 A2 2 0 0 0 6 17 L14 17 A2 2 0 0 0 16 15 L16 12 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.75 9.75 L4.75 3.91 A1.6 1.6 0 0 1 6.37 2.25 L9.62 2.25 A1.6 1.6 0 0 1 11.25 3.91 L11.25 9.75"/><path d="M6.57 6 L7.13 6.57 C7.38 6.83 7.79 6.83 8.05 6.57 L9.42 5.16"/><path d="M1.65 9.75 L14.35 9.75"/><path d="M3.25 9.75 L3.25 12.15 A1.6 1.6 0 0 0 4.75 13.75 L11.25 13.75 A1.6 1.6 0 0 0 12.75 12.15 L12.75 9.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.57 6 L7.13 6.57 C7.38 6.83 7.79 6.83 8.05 6.57 L9.42 5.16" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M0.85 9.75 L15.15 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.75 9.75 L4.75 3.91 A1.6 1.6 0 0 1 6.37 2.25 L9.62 2.25 A1.6 1.6 0 0 1 11.25 3.91 L11.25 9.75 Z" fill="currentColor"/><path d="M3.25 9.75 L3.25 12.15 A1.6 1.6 0 0 0 4.75 13.75 L11.25 13.75 A1.6 1.6 0 0 0 12.75 12.15 L12.75 9.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Vote (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function VoteIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
