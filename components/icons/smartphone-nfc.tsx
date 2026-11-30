import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 2.59 L6 2.59 C9.43 2.59 10 3.20 10 6.90 L10 12.74 C10 16.44 9.43 17.06 6 17.06 L6 17.06 C2.56 17.06 2 16.44 2 12.74 L2 6.90 C2 3.20 2.56 2.59 6 2.59 Z"/><path d="M5.09 14 L6.90 14"/><path d="M12.78 7.04 A5.00 5.00 0 0 1 12.78 12.60 M15.56 4.54 A8.62 8.62 0 0 1 15.56 15.11"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.09 14 L6.90 14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6 2.59 L6 2.59 C9.43 2.59 10 3.20 10 6.90 L10 12.74 C10 16.44 9.43 17.06 6 17.06 L6 17.06 C2.56 17.06 2 16.44 2 12.74 L2 6.90 C2 3.20 2.56 2.59 6 2.59 Z" fill="currentColor"/></g><path d="M12.78 7.04 A5.00 5.00 0 0 1 12.78 12.60 M15.56 4.54 A8.62 8.62 0 0 1 15.56 15.11"/>';
const o16 = '<path d="M4.75 2.12 L4.75 2.12 C7.75 2.12 8.25 2.61 8.25 5.57 L8.25 10.24 C8.25 13.20 7.75 13.69 4.75 13.69 L4.75 13.69 C1.74 13.69 1.25 13.20 1.25 10.24 L1.25 5.57 C1.25 2.61 1.74 2.12 4.75 2.12 Z"/><path d="M3.96 11.25 L5.54 11.25"/><path d="M10.47 5.68 A4.00 4.00 0 0 1 10.47 10.13 M12.70 3.68 A6.9 6.9 0 0 1 12.70 12.14"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M3.96 11.25 L5.54 11.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.75 2.12 L4.75 2.12 C7.75 2.12 8.25 2.61 8.25 5.57 L8.25 10.24 C8.25 13.20 7.75 13.69 4.75 13.69 L4.75 13.69 C1.74 13.69 1.25 13.20 1.25 10.24 L1.25 5.57 C1.25 2.61 1.74 2.12 4.75 2.12 Z" fill="currentColor"/></g><path d="M10.47 5.68 A4.00 4.00 0 0 1 10.47 10.13 M12.70 3.68 A6.9 6.9 0 0 1 12.70 12.14"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Smartphone nfc (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SmartphoneNfcIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
