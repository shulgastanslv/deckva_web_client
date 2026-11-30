import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.06 5 L10.93 5 C14.43 5 15 5.66 15 9.65 L15 10.35 C15 14.34 14.43 15 10.93 15 L7.06 15 C2.75 15 2 14.34 2 10.35 L2 9.65 C2 5.66 2.75 5 7.06 5 Z"/><path d="M15 8 L16.09 8 A1.68 1.68 0 0 1 18 9.75 L18 10.25 A1.68 1.68 0 0 1 16.09 12 L15 12"/><path d="M6 8.87 L6 11.12 M9 8.87 L9 11.12 M12 8.87 L12 11.12"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6 8.87 L6 11.12 M9 8.87 L9 11.12 M12 8.87 L12 11.12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.06 5 L10.93 5 C14.43 5 15 5.66 15 9.65 L15 10.35 C15 14.34 14.43 15 10.93 15 L7.06 15 C2.75 15 2 14.34 2 10.35 L2 9.65 C2 5.66 2.75 5 7.06 5 Z" fill="currentColor"/></g><path d="M15 8 L16.09 8 A1.68 1.68 0 0 1 18 9.75 L18 10.25 A1.68 1.68 0 0 1 16.09 12 L15 12"/>';
const o16 = '<path d="M5.63 4.25 L8.86 4.25 C11.77 4.25 12.25 4.69 12.25 7.69 L12.25 8.30 C12.25 11.31 11.77 11.75 8.86 11.75 L5.63 11.75 C2.31 11.75 1.75 11.31 1.75 8.30 L1.75 7.69 C1.75 4.69 2.31 4.25 5.63 4.25 Z"/><path d="M12.25 6.25 L12.97 6.25 A1.34 1.34 0 0 1 14.25 7.78 L14.25 8.21 A1.34 1.34 0 0 1 12.97 9.75 L12.25 9.75"/><path d="M4.75 7.01 L4.75 8.98 M7.25 7.01 L7.25 8.98 M9.75 7.01 L9.75 8.98"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.75 7.01 L4.75 8.98 M7.25 7.01 L7.25 8.98 M9.75 7.01 L9.75 8.98" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.63 4.25 L8.86 4.25 C11.77 4.25 12.25 4.69 12.25 7.69 L12.25 8.30 C12.25 11.31 11.77 11.75 8.86 11.75 L5.63 11.75 C2.31 11.75 1.75 11.31 1.75 8.30 L1.75 7.69 C1.75 4.69 2.31 4.25 5.63 4.25 Z" fill="currentColor"/></g><path d="M12.25 6.25 L12.97 6.25 A1.34 1.34 0 0 1 14.25 7.78 L14.25 8.21 A1.34 1.34 0 0 1 12.97 9.75 L12.25 9.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Battery full (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BatteryFullIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
