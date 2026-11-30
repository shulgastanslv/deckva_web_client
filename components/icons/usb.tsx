import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 15.96 L10 3.11 M7.35 5.1 L8.80 3.61 C9.46 2.94 10.45 2.94 11.01 3.61 L12.25 5.1 M10 12.83 L5.83 10.93 C5.32 10.70 5 10.20 5 9.66 L5 8.56 M10 10.27 L14.02 8.32 C14.61 8.12 15 7.69 15 7.22 L15 6.28"/><circle cx="5" cy="7.13" r="1.59" fill="currentColor" stroke="none"/><path d="M13.8 3 L15.6 3 A0.57 0.57 0 0 1 16 3.6 L16 5.4 A0.57 0.57 0 0 1 15.6 6 L13.8 6 A0.57 0.57 0 0 1 13 5.4 L13 3.6 A0.57 0.57 0 0 1 13.8 3 Z" fill="currentColor" stroke="none"/><circle cx="10" cy="17.10" r="1.99" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M8.25 12.72 L8.25 2.82 M6.13 4.15 L7.29 3.16 C7.82 2.70 8.62 2.70 9.09 3.16 L10.12 4.15 M8.25 10.21 L4.92 8.7 C4.51 8.51 4.25 8.11 4.25 7.67 L4.25 6.8 M8.25 8.16 L11.26 6.60 C11.56 6.44 11.75 6.10 11.75 5.73 L11.75 4.97"/><circle cx="4.25" cy="5.66" r="1.27" fill="currentColor" stroke="none"/><path d="M11.15 2.75 L12.65 2.75 A0.45 0.45 0 0 1 13.25 3.15 L13.25 4.35 A0.45 0.45 0 0 1 12.65 4.75 L11.15 4.75 A0.45 0.45 0 0 1 10.75 4.35 L10.75 3.15 A0.45 0.45 0 0 1 11.15 2.75 Z" fill="currentColor" stroke="none"/><circle cx="8.25" cy="13.63" r="1.59" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Usb (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UsbIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
