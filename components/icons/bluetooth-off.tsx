import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2.86 2.86 L17.13 17.13" stroke="#000" stroke-width="4.25" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 6.43 L10 3.88 C10 3.30 10.69 3.00 11.11 3.40 L13.13 5.29 C13.65 5.77 13.66 6.59 13.16 7.08 L12.03 8.21 M5.92 13.82 L8.88 11.04 C9.30 10.65 10 10.95 10 11.53 L10 16.10 C10 16.67 10.68 16.95 11.08 16.55 L13.82 13.82"/></g><path d="M2.86 2.86 L17.13 17.13"/>';
const o16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M2.54 2.29 L13.95 13.70" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.25 5.14 L8.25 3.10 C8.25 2.64 8.80 2.40 9.14 2.72 L10.76 4.23 C11.17 4.62 11.18 5.27 10.78 5.67 L9.88 6.57 M4.98 11.05 L7.35 8.83 C7.69 8.52 8.25 8.76 8.25 9.22 L8.25 12.88 C8.25 13.33 8.79 13.56 9.12 13.24 L11.30 11.05"/></g><path d="M2.54 2.29 L13.95 13.70"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Bluetooth off (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BluetoothOffIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
