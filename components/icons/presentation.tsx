import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.5 4 L18.5 4"/><path d="M4 4 L4 11.10 A2 2 0 0 0 5.84 13 L14.84 13 A2 2 0 0 0 17 11.10 L17 4"/><path d="M6.76 9.92 L8.11 8.54 C8.53 8.11 9.20 8.06 9.67 8.42 L9.86 8.57 C10.39 8.93 11.17 8.88 11.66 8.45 L13.76 6.60"/><path d="M10 13 L10 17.5 M7 17.5 L8.80 15.84 C9.49 15.21 10.58 15.21 11.39 15.84 L13.5 17.5"/>';
const s20 = '<path d="M2.5 4 L18.5 4"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.76 9.92 L8.11 8.54 C8.53 8.11 9.20 8.06 9.67 8.42 L9.86 8.57 C10.39 8.93 11.17 8.88 11.66 8.45 L13.76 6.60" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4 4 L4 11.10 A2 2 0 0 0 5.84 13 L14.84 13 A2 2 0 0 0 17 11.10 L17 4 Z" fill="currentColor"/></g><path d="M10 13 L10 17.5 M7 17.5 L8.80 15.84 C9.49 15.21 10.58 15.21 11.39 15.84 L13.5 17.5"/>';
const o16 = '<path d="M1.55 2.75 L14.45 2.75"/><path d="M2.75 2.75 L2.75 8.67 A1.6 1.6 0 0 0 4.44 10.25 L11.71 10.25 A1.6 1.6 0 0 0 13.25 8.67 L13.25 2.75"/><path d="M5.28 7.68 L6.52 6.53 C6.90 6.17 7.51 6.13 7.95 6.44 L8.12 6.55 C8.53 6.86 9.08 6.82 9.43 6.46 L10.94 4.92"/><path d="M8.25 10.25 L8.25 13.85 M5.5 13.85 L7.15 12.52 C7.78 12.02 8.67 12.02 9.24 12.52 L10.75 13.85"/>';
const s16 = '<path d="M1.55 2.75 L14.45 2.75"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.28 7.68 L6.52 6.53 C6.90 6.17 7.51 6.13 7.95 6.44 L8.12 6.55 C8.53 6.86 9.08 6.82 9.43 6.46 L10.94 4.92" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.75 2.75 L2.75 8.67 A1.6 1.6 0 0 0 4.44 10.25 L11.71 10.25 A1.6 1.6 0 0 0 13.25 8.67 L13.25 2.75 Z" fill="currentColor"/></g><path d="M8.25 10.25 L8.25 13.85 M5.5 13.85 L7.15 12.52 C7.78 12.02 8.67 12.02 9.24 12.52 L10.75 13.85"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Presentation (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PresentationIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
