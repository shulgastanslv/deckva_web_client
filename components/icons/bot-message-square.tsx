import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.53 5 L12.66 5 C17.11 5 17.84 5.78 17.84 10.5 L17.84 10.5 C17.84 15.21 17.11 16 12.66 16 L7.22 16 A1.42 1.42 0 0 0 6.45 16.28 L4.88 17.71 A1.42 1.42 0 0 1 3 16.57 L3 10.68 C3 5.80 3.62 5 7.53 5 Z"/><path d="M10 5 L10 1.58"/><path d="M7 9.27 L7 11.41 M13 9.27 L13 11.41"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7 9.27 L7 11.41 M13 9.27 L13 11.41" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.53 5 L12.66 5 C17.11 5 17.84 5.78 17.84 10.5 L17.84 10.5 C17.84 15.21 17.11 16 12.66 16 L7.22 16 A1.42 1.42 0 0 0 6.45 16.28 L4.88 17.71 A1.42 1.42 0 0 1 3 16.57 L3 10.68 C3 5.80 3.62 5 7.53 5 Z" fill="currentColor"/></g><path d="M10 5 L10 1.58"/>';
const o16 = '<path d="M6.19 4.25 L10.02 4.25 C13.54 4.25 14.12 4.85 14.12 8.5 L14.12 8.5 C14.12 12.14 13.54 12.75 10.02 12.75 L5.93 12.75 A1.14 1.14 0 0 0 5.27 12.97 L3.89 14.11 A1.14 1.14 0 0 1 2.25 13.20 L2.25 8.64 C2.25 4.87 2.79 4.25 6.19 4.25 Z"/><path d="M8.25 4.25 L8.25 1.51"/><path d="M5.75 7.55 L5.75 9.20 M10.25 7.55 L10.25 9.20"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.75 7.55 L5.75 9.20 M10.25 7.55 L10.25 9.20" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.19 4.25 L10.02 4.25 C13.54 4.25 14.12 4.85 14.12 8.5 L14.12 8.5 C14.12 12.14 13.54 12.75 10.02 12.75 L5.93 12.75 A1.14 1.14 0 0 0 5.27 12.97 L3.89 14.11 A1.14 1.14 0 0 1 2.25 13.20 L2.25 8.64 C2.25 4.87 2.79 4.25 6.19 4.25 Z" fill="currentColor"/></g><path d="M8.25 4.25 L8.25 1.51"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bot message square (AI). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BotMessageSquareIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
