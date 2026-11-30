import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.67 5 L11.32 5 C15.34 5 16 5.64 16 9.54 L16 12.45 C16 16.35 15.34 17 11.32 17 L8.67 17 C4.66 17 4 16.35 4 12.45 L4 9.54 C4 5.64 4.66 5 8.67 5 Z"/><path d="M8 5 L8 3.15 A1.29 1.29 0 0 1 9.11 2 L10.88 2 A1.29 1.29 0 0 1 12 3.15 L12 5"/><path d="M10 5 L10 17"/><path d="M7 17 L7 18.03 M13 17 L13 18.03"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 3.61 L10 18.54" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.67 5 L11.32 5 C15.34 5 16 5.64 16 9.54 L16 12.45 C16 16.35 15.34 17 11.32 17 L8.67 17 C4.66 17 4 16.35 4 12.45 L4 9.54 C4 5.64 4.66 5 8.67 5 Z" fill="currentColor"/></g><path d="M8 5 L8 3.15 A1.29 1.29 0 0 1 9.11 2 L10.88 2 A1.29 1.29 0 0 1 12 3.15 L12 5"/><path d="M7 17 L7 18.03 M13 17 L13 18.03"/>';
const o16 = '<path d="M6.92 4.25 L9.24 4.25 C12.2 4.25 12.75 4.76 12.75 7.85 L12.75 10.15 C12.75 13.23 12.2 13.75 9.24 13.75 L6.92 13.75 C3.8 13.75 3.25 13.23 3.25 10.15 L3.25 7.85 C3.25 4.76 3.8 4.25 6.92 4.25 Z"/><path d="M6.25 4.25 L6.25 2.71 A1.03 1.03 0 0 1 7.36 1.75 L8.91 1.75 A1.03 1.03 0 0 1 9.75 2.71 L9.75 4.25"/><path d="M8.25 4.25 L8.25 13.75"/><path d="M5.75 13.75 L5.75 14.57 M10.25 13.75 L10.25 14.57"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 3.09 L8.25 14.98" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.92 4.25 L9.24 4.25 C12.2 4.25 12.75 4.76 12.75 7.85 L12.75 10.15 C12.75 13.23 12.2 13.75 9.24 13.75 L6.92 13.75 C3.8 13.75 3.25 13.23 3.25 10.15 L3.25 7.85 C3.25 4.76 3.8 4.25 6.92 4.25 Z" fill="currentColor"/></g><path d="M6.25 4.25 L6.25 2.71 A1.03 1.03 0 0 1 7.36 1.75 L8.91 1.75 A1.03 1.03 0 0 1 9.75 2.71 L9.75 4.25"/><path d="M5.75 13.75 L5.75 14.57 M10.25 13.75 L10.25 14.57"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Luggage (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LuggageIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
