import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.32 12 L15.67 12 A2.32 2.32 0 0 1 18 14.34 L18 15.65 A2.32 2.32 0 0 1 15.67 18 L4.32 18 A2.32 2.32 0 0 1 2 15.65 L2 14.34 A2.32 2.32 0 0 1 4.32 12 Z"/><circle cx="5.35" cy="15" r="0.98" fill="currentColor" stroke="none"/><circle cx="8.45" cy="15" r="0.98" fill="currentColor" stroke="none"/><path d="M10 2.45 L10 8.15 M7.16 6.06 L8.72 7.62 C9.42 8.33 10.57 8.33 11.27 7.62 L12.83 6.06"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="5.35" cy="15" r="0.98" fill="#000"/><circle cx="8.45" cy="15" r="0.98" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M4.32 12 L15.67 12 A2.32 2.32 0 0 1 18 14.34 L18 15.65 A2.32 2.32 0 0 1 15.67 18 L4.32 18 A2.32 2.32 0 0 1 2 15.65 L2 14.34 A2.32 2.32 0 0 1 4.32 12 Z" fill="currentColor"/></g><path d="M10 2.45 L10 8.15 M7.16 6.06 L8.72 7.62 C9.42 8.33 10.57 8.33 11.27 7.62 L12.83 6.06"/>';
const o16 = '<path d="M3.63 9.25 L12.50 9.25 A1.85 1.85 0 0 1 14.25 11.20 L14.25 12.29 A1.85 1.85 0 0 1 12.50 14.25 L3.63 14.25 A1.85 1.85 0 0 1 1.75 12.29 L1.75 11.20 A1.85 1.85 0 0 1 3.63 9.25 Z"/><circle cx="4.47" cy="11.75" r="1" fill="currentColor" stroke="none"/><circle cx="6.99" cy="11.75" r="1" fill="currentColor" stroke="none"/><path d="M8.25 1.61 L8.25 6.17 M5.94 4.50 L7.21 5.75 C7.78 6.31 8.67 6.31 9.20 5.75 L10.37 4.50"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="4.47" cy="11.75" r="1" fill="#000"/><circle cx="6.99" cy="11.75" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M3.63 9.25 L12.50 9.25 A1.85 1.85 0 0 1 14.25 11.20 L14.25 12.29 A1.85 1.85 0 0 1 12.50 14.25 L3.63 14.25 A1.85 1.85 0 0 1 1.75 12.29 L1.75 11.20 A1.85 1.85 0 0 1 3.63 9.25 Z" fill="currentColor"/></g><path d="M8.25 1.61 L8.25 6.17 M5.94 4.50 L7.21 5.75 C7.78 6.31 8.67 6.31 9.20 5.75 L10.37 4.50"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Hard drive download (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HardDriveDownloadIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
