import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.11 7 L13.88 7 A0.75 0.75 0 0 1 14.62 7.90 L13.63 15.10 C13.30 17.59 12.87 18 10.57 18 L9.42 18 C7.13 18 6.69 17.59 6.36 15.10 L5.37 7.90 A0.75 0.75 0 0 1 6.11 7 Z"/><path d="M4 7 L16 7 M10 7 L10 3.88 A1 1 0 0 1 11 3 L14 3"/><path d="M6.25 12 L13.75 12"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M4.5 12 L15.5 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.11 7 L13.88 7 A0.75 0.75 0 0 1 14.62 7.90 L13.63 15.10 C13.30 17.59 12.87 18 10.57 18 L9.42 18 C7.13 18 6.69 17.59 6.36 15.10 L5.37 7.90 A0.75 0.75 0 0 1 6.11 7 Z" fill="currentColor"/></g><path d="M4 7 L16 7 M10 7 L10 3.88 A1 1 0 0 1 11 3 L14 3"/>';
const o16 = '<path d="M5.14 5.75 L11.35 5.75 A0.6 0.6 0 0 1 11.94 6.47 L11.16 12.08 C10.89 13.94 10.54 14.25 8.70 14.25 L7.79 14.25 C5.95 14.25 5.60 13.94 5.34 12.08 L4.55 6.47 A0.6 0.6 0 0 1 5.14 5.75 Z"/><path d="M3.45 5.75 L13.05 5.75 M8.25 5.75 L8.25 3.02 A0.8 0.8 0 0 1 9.05 2.25 L11.45 2.25"/><path d="M5.25 9.75 L11.25 9.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M3.85 9.75 L12.65 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.14 5.75 L11.35 5.75 A0.6 0.6 0 0 1 11.94 6.47 L11.16 12.08 C10.89 13.94 10.54 14.25 8.70 14.25 L7.79 14.25 C5.95 14.25 5.60 13.94 5.34 12.08 L4.55 6.47 A0.6 0.6 0 0 1 5.14 5.75 Z" fill="currentColor"/></g><path d="M3.45 5.75 L13.05 5.75 M8.25 5.75 L8.25 3.02 A0.8 0.8 0 0 1 9.05 2.25 L11.45 2.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Cup soda (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CupSodaIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
