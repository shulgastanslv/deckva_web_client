import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.46 3 L13.35 3 C17.34 3 18 3.62 18 7.42 L18 8.57 C18 12.37 17.34 13 13.35 13 L6.46 13 C2.63 13 2 12.37 2 8.57 L2 7.42 C2 3.62 2.63 3 6.46 3 Z"/><path d="M10 13 L10 17 M6.32 17 L13.5 17"/><path d="M9.44 6.04 L11.89 7.29 A0.83 0.83 0 0 1 11.89 8.71 L9.44 9.95 A0.83 0.83 0 0 1 8 9.25 L8 6.75 A0.83 0.83 0 0 1 9.44 6.04 Z" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9.44 6.04 L11.89 7.29 A0.83 0.83 0 0 1 11.89 8.71 L9.44 9.95 A0.83 0.83 0 0 1 8 9.25 L8 6.75 A0.83 0.83 0 0 1 9.44 6.04 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M6.46 3 L13.35 3 C17.34 3 18 3.62 18 7.42 L18 8.57 C18 12.37 17.34 13 13.35 13 L6.46 13 C2.63 13 2 12.37 2 8.57 L2 7.42 C2 3.62 2.63 3 6.46 3 Z" fill="currentColor"/></g><path d="M10 13 L10 17 M6.32 17 L13.5 17"/>';
const o16 = '<path d="M5.47 2.75 L10.76 2.75 C13.75 2.75 14.25 3.25 14.25 6.29 L14.25 7.20 C14.25 10.24 13.75 10.75 10.76 10.75 L5.47 10.75 C2.27 10.75 1.75 10.24 1.75 7.20 L1.75 6.29 C1.75 3.25 2.27 2.75 5.47 2.75 Z"/><path d="M8.25 10.75 L8.25 13.25 M5.35 13.25 L10.87 13.25"/><path d="M7.83 5.18 L9.67 6.18 A0.66 0.66 0 0 1 9.67 7.31 L7.83 8.31 A0.66 0.66 0 0 1 6.75 7.75 L6.75 5.75 A0.66 0.66 0 0 1 7.83 5.18 Z" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.83 5.18 L9.67 6.18 A0.66 0.66 0 0 1 9.67 7.31 L7.83 8.31 A0.66 0.66 0 0 1 6.75 7.75 L6.75 5.75 A0.66 0.66 0 0 1 7.83 5.18 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M5.47 2.75 L10.76 2.75 C13.75 2.75 14.25 3.25 14.25 6.29 L14.25 7.20 C14.25 10.24 13.75 10.75 10.76 10.75 L5.47 10.75 C2.27 10.75 1.75 10.24 1.75 7.20 L1.75 6.29 C1.75 3.25 2.27 2.75 5.47 2.75 Z" fill="currentColor"/></g><path d="M8.25 10.75 L8.25 13.25 M5.35 13.25 L10.87 13.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Monitor play (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MonitorPlayIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
