import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2.38 2.38 L17.61 17.61" stroke="#000" stroke-width="5.25" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.92 10.81 A7.07 7.07 0 1 0 17.07 10.81 A7.07 7.07 0 1 0 2.92 10.81 Z"/><path d="M1.84 4.28 L4.28 1.84 M18.16 4.28 L15.71 1.84 M5.10 15.98 L3.2 18.16"/></g><path d="M2.38 2.38 L17.61 17.61"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2.38 2.38 L17.61 17.61" stroke="#000" stroke-width="5.25" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.92 10.81 A7.07 7.07 0 1 0 17.07 10.81 A7.07 7.07 0 1 0 2.92 10.81 Z" fill="currentColor"/><path d="M1.84 4.28 L4.28 1.84 M18.16 4.28 L15.71 1.84 M5.10 15.98 L3.2 18.16"/></g><path d="M2.38 2.38 L17.61 17.61"/>';
const o16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.90 1.90 L14.09 14.09" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.34 8.65 A5.65 5.65 0 1 0 13.65 8.65 A5.65 5.65 0 1 0 2.34 8.65 Z"/><path d="M1.47 3.43 L3.43 1.47 M14.52 3.43 L12.57 1.47 M4.08 12.78 L2.56 14.52"/></g><path d="M1.90 1.90 L14.09 14.09"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.90 1.90 L14.09 14.09" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.34 8.65 A5.65 5.65 0 1 0 13.65 8.65 A5.65 5.65 0 1 0 2.34 8.65 Z" fill="currentColor"/><path d="M1.47 3.43 L3.43 1.47 M14.52 3.43 L12.57 1.47 M4.08 12.78 L2.56 14.52"/></g><path d="M1.90 1.90 L14.09 14.09"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Alarm clock off (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AlarmClockOffIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
